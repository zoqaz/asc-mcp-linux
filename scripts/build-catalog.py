#!/usr/bin/env python3
"""Build a compact executable catalog from the MIT-licensed asc-mcp manifest.

Source: https://github.com/zelentsov-dev/asc-mcp
Copyright (c) 2025 Aleksei Zelentsov, MIT License.

The Swift server is macOS-only. This script keeps tool names, Apple
operation ids, HTTP paths, and input bindings, and drops contract metadata
that the TypeScript runtime does not execute.
"""

from __future__ import annotations

import json
import os
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REFERENCE = Path(os.environ.get("ASC_MCP_REFERENCE", "/tmp/asc-mcp"))
TOOLS_DIR = REFERENCE / "Sources/asc-mcp/Resources/OperationManifest/tools"
OUT = ROOT / "src/manifest/catalog.json"
OMITTED = ROOT / "docs/OMITTED.md"

LINKAGE_TYPES = {
    "beta_testers_add_to_builds": "builds",
    "beta_testers_add_to_groups": "betaGroups",
    "beta_testers_remove_from_builds": "builds",
    "beta_testers_remove_from_groups": "betaGroups",
    "beta_groups_add_builds": "builds",
    "beta_groups_add_testers": "betaTesters",
    "beta_groups_remove_builds": "builds",
    "beta_groups_remove_testers": "betaTesters",
    "builds_add_individual_testers": "betaTesters",
    "builds_add_to_beta_groups": "betaGroups",
    "builds_remove_individual_testers": "betaTesters",
    "app_versions_attach_build": "builds",
    "subscriptions_set_retention_message": "retentionMessages",
}

OVERLAYS = {
    "apps_list": (
        "[READ] List apps in App Store Connect (GET /v1/apps). "
        "Filter with bundle_id, name, app_ids, skus, platforms, or app_store_states. "
        "Pass next_url back unchanged to continue, or set follow_pages (1-10)."
    ),
    "apps_get_details": (
        "[READ] Get one app by id (GET /v1/apps/{id}), including bundle id, name, sku, and primary locale."
    ),
    "apps_create_localization": (
        "[WRITE] Mutating. Create an App Store version localization "
        "(POST /v1/appStoreVersionLocalizations) for description, keywords, promotional text, "
        "what's new, and marketing/support URLs. This is not the app name/subtitle resource; "
        "use app_info_create_localization for name, subtitle, and privacy URL. "
        "Requires version_id and locale (for example en-US)."
    ),
    "apps_delete_localization": (
        "[DESTRUCTIVE] Mutating and irreversible. Delete an App Store version localization "
        "(DELETE /v1/appStoreVersionLocalizations/{id}). Requires confirm=true."
    ),
    "app_info_list": (
        "[READ] List app infos for an app (GET /v1/apps/{id}/appInfos). "
        "App infos own the localizable name, subtitle, and privacy policy URL."
    ),
    "app_info_get": (
        "[READ] Get one app info (GET /v1/appInfos/{id}), including categories and related localizations when requested."
    ),
    "app_info_list_localizations": (
        "[READ] List app info localizations (GET /v1/appInfos/{id}/appInfoLocalizations). "
        "Each localization has locale, name, subtitle, privacyPolicyUrl, privacyChoicesUrl, and privacyPolicyText. "
        "Filter with locale."
    ),
    "app_info_create_localization": (
        "[WRITE] Mutating. Create an app info localization (POST /v1/appInfoLocalizations) "
        "for a locale's app name, subtitle, and privacy URLs. Requires info_id and locale."
    ),
    "app_info_update_localization": (
        "[WRITE] Mutating. Update an app info localization (PATCH /v1/appInfoLocalizations/{id}). "
        "Sets name, subtitle, privacyPolicyUrl, privacyChoicesUrl, and/or privacyPolicyText. "
        "Pass null to clear a value Apple allows to be cleared."
    ),
    "app_info_delete_localization": (
        "[DESTRUCTIVE] Mutating and irreversible. Delete an app info localization "
        "(DELETE /v1/appInfoLocalizations/{id}). Requires confirm=true."
    ),
    "app_info_get_localization": (
        "[READ] Get one app info localization (GET /v1/appInfoLocalizations/{id}): "
        "name, subtitle, privacy policy URL, and locale."
    ),
    "app_store_version_localizations_list": (
        "[READ] List App Store version localizations using the correct endpoint "
        "GET /v1/appStoreVersions/{id}/appStoreVersionLocalizations. "
        "Returns description, keywords, promotionalText, whatsNew, marketingUrl, and supportUrl. "
        "Do not call a localizations route nested under /v1/apps; that path is not the Apple API."
    ),
    "app_store_version_localizations_get": (
        "[READ] Get one App Store version localization "
        "(GET /v1/appStoreVersionLocalizations/{id}): description, keywords, promotional text, what's new, and URLs."
    ),
    "app_versions_list": (
        "[READ] List App Store versions for an app (GET /v1/apps/{id}/appStoreVersions). "
        "Includes version string, platform, and appVersionState."
    ),
    "app_versions_get": (
        "[READ] Get one App Store version (GET /v1/appStoreVersions/{id})."
    ),
    "app_versions_create": (
        "[WRITE] Mutating. Create an App Store version (POST /v1/appStoreVersions). "
        "Requires app_id, platform (IOS, MAC_OS, TV_OS, VISION_OS), and version_string."
    ),
    "app_versions_update": (
        "[WRITE] Mutating. Update an App Store version (PATCH /v1/appStoreVersions/{id}): "
        "release type, copyright, version string, downloadable, and usesIdfa."
    ),
    "app_versions_delete": (
        "[DESTRUCTIVE] Mutating and irreversible. Delete an App Store version that Apple still allows to be deleted "
        "(DELETE /v1/appStoreVersions/{id}). Requires confirm=true and confirm_version_id equal to version_id."
    ),
    "app_versions_create_phased_release": (
        "[WRITE] Mutating. Create a phased release for a version (POST /v1/appStoreVersionPhasedReleases). "
        "Requires confirm_version_id equal to version_id."
    ),
    "app_versions_get_phased_release": (
        "[READ] Get the phased release for a version (GET /v1/appStoreVersions/{id}/appStoreVersionPhasedRelease)."
    ),
    "app_versions_update_phased_release": (
        "[WRITE] Mutating. Update a phased release (PATCH /v1/appStoreVersionPhasedReleases/{id}). "
        "Requires confirm_phased_release_id equal to phased_release_id."
    ),
    "app_versions_delete_phased_release": (
        "[DESTRUCTIVE] Mutating. Delete a phased release (DELETE /v1/appStoreVersionPhasedReleases/{id}). "
        "Requires confirm=true and confirm_phased_release_id equal to phased_release_id."
    ),
    "reviews_list": (
        "[READ] List customer reviews for an app (GET /v1/apps/{id}/customerReviews). "
        "Filter by rating, territory, and sort."
    ),
    "reviews_get": "[READ] Get one customer review (GET /v1/customerReviews/{id}).",
    "reviews_create_response": (
        "[WRITE] Mutating. Publish a public response to a customer review "
        "(POST /v1/customerReviewResponses). Requires review_id and response_body."
    ),
    "reviews_delete_response": (
        "[DESTRUCTIVE] Mutating. Delete a customer review response "
        "(DELETE /v1/customerReviewResponses/{id}). Requires confirm=true."
    ),
    "analytics_create_report_request": (
        "[WRITE] Mutating. Create an analytics report request for an app "
        "(POST /v1/analyticsReportRequests). access_type is ONGOING or ONE_TIME_SNAPSHOT."
    ),
    "analytics_list_report_requests": (
        "[READ] List analytics report requests for an app (GET /v1/apps/{id}/analyticsReportRequests)."
    ),
    "analytics_list_reports": (
        "[READ] List reports inside an analytics report request (GET /v1/analyticsReportRequests/{id}/reports)."
    ),
    "analytics_list_instances": (
        "[READ] List instances of an analytics report (GET /v1/analyticsReports/{id}/instances)."
    ),
    "analytics_list_segments": (
        "[READ] List downloadable segments of an analytics report instance "
        "(GET /v1/analyticsReportInstances/{id}/segments). Use analytics_download_segment to fetch one."
    ),
    "analytics_financial_report": (
        "[READ] Download a finance report (GET /v1/financeReports) as gzip TSV, decompress it, and parse rows. "
        "Requires vendor_number (or ASC_VENDOR_NUMBER), report_type (FINANCIAL), report_date (YYYY-MM), and region_code. "
        "summary_only returns column totals; limit caps returned rows."
    ),
    "analytics_sales_report": (
        "[READ] Download a sales report (GET /v1/salesReports) as gzip TSV, decompress it, and parse rows. "
        "Typical ASO/sales query: report_type SALES, report_sub_type SUMMARY, frequency DAILY, version 1_0, "
        "report_date YYYY-MM-DD. vendor_number falls back to ASC_VENDOR_NUMBER. "
        "app_id filters parsed rows. summary_only aggregates numeric columns."
    ),
    "builds_list": "[READ] List TestFlight and App Store builds (GET /v1/builds).",
    "builds_get": "[READ] Get one build (GET /v1/builds/{id}), including processing state and version.",
    "beta_groups_list": "[READ] List TestFlight beta groups (GET /v1/betaGroups).",
    "beta_groups_create": (
        "[WRITE] Mutating. Create a TestFlight beta group (POST /v1/betaGroups)."
    ),
    "beta_groups_add_testers": (
        "[WRITE] Mutating. Add testers to a beta group "
        "(POST /v1/betaGroups/{id}/relationships/betaTesters)."
    ),
    "beta_testers_list": "[READ] List TestFlight beta testers (GET /v1/betaTesters).",
    "beta_testers_create": (
        "[WRITE] Mutating. Create a TestFlight beta tester (POST /v1/betaTesters)."
    ),
    "beta_app_list_localizations": (
        "[READ] List TestFlight beta app localizations (GET /v1/apps/{id}/betaAppLocalizations): "
        "description, feedback email, and marketing/privacy URLs."
    ),
    "beta_app_create_localization": (
        "[WRITE] Mutating. Create a TestFlight beta app localization (POST /v1/betaAppLocalizations)."
    ),
    "beta_app_update_localization": (
        "[WRITE] Mutating. Update a TestFlight beta app localization (PATCH /v1/betaAppLocalizations/{id})."
    ),
    "beta_app_submit_for_review": (
        "[WRITE] Mutating. Submit a build for TestFlight beta review (POST /v1/betaAppReviewSubmissions)."
    ),
    "review_submissions_list": (
        "[READ] List App Store review submissions (GET /v1/reviewSubmissions)."
    ),
    "review_submissions_create": (
        "[WRITE] Mutating. Create an empty review submission (POST /v1/reviewSubmissions) for an app and platform. "
        "Add a version with review_submissions_add_item, then submit with review_submissions_submit."
    ),
    "review_submissions_add_item": (
        "[WRITE] Mutating. Attach an App Store version or other reviewable item to a submission "
        "(POST /v1/reviewSubmissionItems)."
    ),
    "review_submissions_submit": (
        "[DESTRUCTIVE] Mutating. Submit a review submission to App Review "
        "(PATCH /v1/reviewSubmissions/{id} with submitted=true). Requires confirm=true. "
        "This sends the version to Apple and should not be retried if the outcome is unknown."
    ),
    "review_submissions_cancel": (
        "[DESTRUCTIVE] Mutating. Cancel a review submission. Requires confirm=true."
    ),
    "pricing_get_availability": (
        "[READ] Read app availability (GET /v1/apps/{id}/appAvailabilityV2)."
    ),
    "pricing_list_territories": "[READ] List App Store territories (GET /v1/territories).",
    "pricing_get_price_schedule": (
        "[READ] Read the app price schedule (GET /v1/apps/{id}/appPriceSchedule)."
    ),
    "pricing_list_price_points": (
        "[READ] List app price points (GET /v1/apps/{id}/appPricePoints)."
    ),
    "iap_list": "[READ] List in-app purchases for an app (GET /v1/apps/{id}/inAppPurchasesV2).",
    "iap_get": "[READ] Get one in-app purchase (GET /v2/inAppPurchases/{id}).",
    "ppo_list_experiments": (
        "[READ] List product page optimization experiments (GET /v1/apps/{id}/appStoreVersionExperimentsV2)."
    ),
    "ppo_get_experiment": (
        "[READ] Get one product page optimization experiment (GET /v2/appStoreVersionExperiments/{id})."
    ),
    "custom_pages_list": (
        "[READ] List custom product pages (GET /v1/apps/{id}/appCustomProductPages)."
    ),
    "custom_pages_get": "[READ] Get one custom product page (GET /v1/appCustomProductPages/{id}).",
    "screenshots_delete": (
        "[DESTRUCTIVE] Mutating. Delete one screenshot (DELETE /v1/appScreenshots/{id}). "
        "Requires confirm=true and confirm_screenshot_id equal to screenshot_id."
    ),
    "screenshots_delete_preview": (
        "[DESTRUCTIVE] Mutating. Delete one app preview (DELETE /v1/appPreviews/{id}). "
        "Requires confirm=true and confirm_preview_id equal to preview_id."
    ),
    "screenshots_get": "[READ] Get one screenshot reservation (GET /v1/appScreenshots/{id}).",
    "screenshots_get_set": "[READ] Get one screenshot set (GET /v1/appScreenshotSets/{id}).",
    "screenshots_list": "[READ] List screenshots in a set (GET /v1/appScreenshotSets/{id}/appScreenshots).",
    "screenshots_list_previews": "[READ] List app previews in a set (GET /v1/appPreviewSets/{id}/appPreviews).",
}


def humanize(name: str) -> str:
    return name.replace("_", " ")


def effect_label(effect: str) -> str:
    return {
        "read": "[READ]",
        "write": "[WRITE] Mutating.",
        "destructive": "[DESTRUCTIVE] Mutating and irreversible. Requires confirm=true.",
        "local": "[LOCAL]",
    }.get(effect, "[READ]")


def describe(name: str, effect: str, method: str, path: str, fields: list[dict]) -> str:
    if name in OVERLAYS:
        return OVERLAYS[name]
    shown = []
    seen = set()
    for field in fields:
        if field["name"] in seen:
            continue
        seen.add(field["name"])
        shown.append(field["name"])
        if len(shown) >= 10:
            break
    field_text = ", ".join(shown) if shown else "none"
    confirms = [f["name"] for f in fields if f["name"].startswith("confirm_")]
    extra = ""
    if confirms:
        pairs = ", ".join(f"{c} must equal {c[len('confirm_'):]}" for c in confirms)
        extra = f" Confirmation: {pairs}."
    page = ""
    if method == "get":
        page = " Pagination: next_url, or follow_pages from 1 to 10."
    return (
        f"{effect_label(effect)} {humanize(name)}. "
        f"Apple {method.upper()} {path}. Fields: {field_text}.{extra}{page}"
    )


def dedupe_fields(raw_fields: list[dict]) -> list[dict]:
    order: list[str] = []
    grouped: dict[str, dict] = {}
    for field in raw_fields:
        name = field["toolField"]
        source = field.get("sourceKind")
        binding = None
        if source == "parameter" and field.get("location") == "query":
            binding = {"source": "query", "appleName": field.get("appleName")}
        elif source == "parameter" and field.get("location") == "path":
            binding = {"source": "path", "appleName": field.get("appleName") or "id"}
        elif source == "requestBody" and field.get("jsonPointer"):
            binding = {"source": "body", "pointer": field["jsonPointer"]}
        elif source == "local":
            binding = {"source": "local", "localRole": field.get("localRole") or ""}
        elif source == "derived" and field.get("jsonPointer"):
            binding = {"source": "body", "pointer": field["jsonPointer"]}
        else:
            continue
        if name not in grouped:
            grouped[name] = {"name": name, "bindings": []}
            order.append(name)
        key = json.dumps(binding, sort_keys=True)
        existing = {json.dumps(item, sort_keys=True) for item in grouped[name]["bindings"]}
        if key not in existing:
            grouped[name]["bindings"].append(binding)
    return [grouped[name] for name in order]


def classify_inputs(operation: dict) -> tuple[dict | None, str | None]:
    fixed = []
    fixed_query = []
    derived = []
    for item in operation.get("inputs") or []:
        kind = item.get("sourceKind")
        if kind == "fixed":
            if item.get("jsonPointer"):
                fixed.append({"pointer": item["jsonPointer"], "value": item.get("fixedValue")})
            elif item.get("location") == "query" and item.get("appleName"):
                fixed_query.append({"appleName": item["appleName"], "value": item.get("fixedValue")})
            else:
                return None, "fixed input is missing a JSON pointer and a query name"
        elif kind == "derived":
            pointer = item.get("jsonPointer")
            sources = [str(part) for part in item.get("derivedFrom") or []]
            if not pointer or not sources:
                return None, "derived input is missing a pointer or source"
            for source in sources:
                if source.startswith("local:") or "/" in source or ":" in source:
                    return None, f"derived input {pointer} depends on {source}"
            derived.append({"pointer": pointer, "from": sources})
    return {"fixed": fixed, "fixedQuery": fixed_query, "derived": derived}, None


def linkage_for(tool: dict, operation: dict) -> dict | None:
    path = operation.get("path") or ""
    if "/relationships/" not in path:
        return None
    body_pointers = [
        field.get("jsonPointer")
        for field in tool.get("fields") or []
        if field.get("sourceKind") == "requestBody"
    ]
    if "/data" in body_pointers:
        mode = "many"
    elif "/data/id" in body_pointers:
        mode = "one"
    else:
        return None
    resource_type = LINKAGE_TYPES.get(tool["tool"])
    if not resource_type:
        return {"error": f"no linkage resource type mapped for {tool['tool']}"}
    return {"type": resource_type, "mode": mode}


def is_upload(tool: dict) -> bool:
    if tool.get("kind") != "compound":
        return False
    methods = {op.get("method") for op in tool.get("operations") or []}
    names = {field.get("toolField") for field in tool.get("fields") or []}
    return "post" in methods and "patch" in methods and bool(names & {"file_path", "file_paths"})


def extract_upload(tool: dict) -> dict | None:
    operations = tool["operations"]
    post = next(op for op in operations if op["method"] == "post")
    patch = next(op for op in operations if op["method"] == "patch")
    delete = next((op for op in operations if op["method"] == "delete"), None)
    if not delete:
        return None
    parent_rel = None
    parent_type = None
    reserve_type = None
    for item in post.get("inputs") or []:
        if item.get("sourceKind") != "fixed":
            continue
        pointer = item.get("jsonPointer") or ""
        if pointer == "/data/type":
            reserve_type = item.get("fixedValue")
        match = re.fullmatch(r"/data/relationships/([^/]+)/data/type", pointer)
        if match:
            parent_rel = match.group(1)
            parent_type = item.get("fixedValue")
    if not reserve_type or not parent_rel or not parent_type:
        return None
    parent_arg = None
    extras = []
    file_arg = None
    for field in tool["fields"]:
        name = field["toolField"]
        if name in ("file_path", "file_paths") and file_arg is None:
            file_arg = name
        pointer = field.get("jsonPointer") or ""
        if pointer == f"/data/relationships/{parent_rel}/data/id":
            parent_arg = name
        elif (
            field.get("sourceKind") == "requestBody"
            and pointer.startswith("/data/attributes/")
            and name not in ("file_path", "file_paths")
        ):
            extras.append({"name": name, "pointer": pointer})
    if not parent_arg or not file_arg:
        return None
    commit_type = reserve_type
    for item in patch.get("inputs") or []:
        if item.get("jsonPointer") == "/data/type" and item.get("sourceKind") == "fixed":
            commit_type = item.get("fixedValue")
    return {
        "reservePath": post["path"],
        "reserveType": reserve_type,
        "parentArg": parent_arg,
        "parentRel": parent_rel,
        "parentType": parent_type,
        "commitPath": patch["path"],
        "commitType": commit_type,
        "deletePath": delete["path"],
        "fileArg": file_arg,
        "extraAttributes": extras,
    }


def operation_payload(operation: dict, inputs: dict) -> dict:
    return {
        "method": operation["method"].lower(),
        "path": operation["path"],
        "operationId": operation.get("operationId"),
        "fixed": inputs["fixed"],
        "fixedQuery": inputs["fixedQuery"],
        "derived": inputs["derived"],
    }


def extra_tools() -> list[dict]:
    def field(name: str, source: str, **extra) -> dict:
        binding = {"source": source}
        binding.update(extra)
        return {"name": name, "bindings": [binding]}

    return [
        {
            "name": "app_info_get_localization",
            "worker": "app_info",
            "kind": "direct",
            "effect": "read",
            "operation": {
                "method": "get",
                "path": "/v1/appInfoLocalizations/{id}",
                "operationId": "appInfoLocalizations_getInstance",
                "fixed": [],
                "fixedQuery": [],
                "derived": [],
            },
            "fields": [field("localization_id", "path", appleName="id")],
        },
        {
            "name": "app_store_version_localizations_list",
            "worker": "versions",
            "kind": "direct",
            "effect": "read",
            "operation": {
                "method": "get",
                "path": "/v1/appStoreVersions/{id}/appStoreVersionLocalizations",
                "operationId": "appStoreVersions_appStoreVersionLocalizations_getToManyRelated",
                "fixed": [],
                "fixedQuery": [],
                "derived": [],
            },
            "fields": [
                field("version_id", "path", appleName="id"),
                field("locale", "query", appleName="filter[locale]"),
                field("limit", "query", appleName="limit"),
                field("next_url", "local", localRole="Apple continuation URL for this collection."),
            ],
        },
        {
            "name": "app_store_version_localizations_get",
            "worker": "versions",
            "kind": "direct",
            "effect": "read",
            "operation": {
                "method": "get",
                "path": "/v1/appStoreVersionLocalizations/{id}",
                "operationId": "appStoreVersionLocalizations_getInstance",
                "fixed": [],
                "fixedQuery": [],
                "derived": [],
            },
            "fields": [field("localization_id", "path", appleName="id")],
        },
        {
            "name": "analytics_sales_report",
            "worker": "analytics",
            "kind": "report",
            "effect": "read",
            "operation": {
                "method": "get",
                "path": "/v1/salesReports",
                "operationId": "salesReports_getCollection",
                "fixed": [],
                "fixedQuery": [],
                "derived": [],
            },
            "fields": [
                field("vendor_number", "query", appleName="filter[vendorNumber]"),
                field("report_type", "query", appleName="filter[reportType]"),
                field("report_sub_type", "query", appleName="filter[reportSubType]"),
                field("frequency", "query", appleName="filter[frequency]"),
                field("report_date", "query", appleName="filter[reportDate]"),
                field("version", "query", appleName="filter[version]"),
                field("app_id", "local", localRole="Filter parsed TSV rows whose cells equal this id."),
                field("summary_only", "local", localRole="Return numeric column totals instead of rows."),
                field("limit", "local", localRole="Maximum parsed rows to return."),
            ],
        },
    ]


def convert_direct(worker: str, tool: dict) -> tuple[dict | None, str | None]:
    operation = tool["operations"][0]
    inputs, reason = classify_inputs(operation)
    if reason or inputs is None:
        return None, reason
    linkage = linkage_for(tool, operation)
    if linkage and linkage.get("error"):
        return None, linkage["error"]
    fields = dedupe_fields(tool.get("fields") or [])
    payload = operation_payload(operation, inputs)
    kind = "direct"
    if payload["path"] in ("/v1/salesReports", "/v1/financeReports"):
        kind = "report"
    converted = {
        "name": tool["tool"],
        "worker": worker,
        "kind": kind,
        "effect": tool.get("effect") or "read",
        "operation": payload,
        "fields": fields,
    }
    if linkage:
        converted["linkage"] = {"type": linkage["type"], "mode": linkage["mode"]}
    if any(field["name"] == "clear" for field in fields):
        converted["allowClear"] = True
    converted["description"] = describe(
        converted["name"], converted["effect"], payload["method"], payload["path"], fields
    )
    return converted, None


def convert_upload(worker: str, tool: dict) -> tuple[dict | None, str | None]:
    spec = extract_upload(tool)
    if not spec:
        return None, "upload workflow could not be normalized"
    file_arg = spec["fileArg"]
    kind = "upload_batch" if file_arg == "file_paths" else "upload"
    fields = [
        {
            "name": spec["parentArg"],
            "bindings": [{"source": "local", "localRole": "Parent resource id for the reservation."}],
        },
        {
            "name": file_arg,
            "bindings": [{"source": "local", "localRole": "Absolute path of the file to upload."}],
        },
    ]
    for extra in spec["extraAttributes"]:
        fields.append(
            {"name": extra["name"], "bindings": [{"source": "body", "pointer": extra["pointer"]}]}
        )
    effect = tool.get("effect") or "write"
    description = OVERLAYS.get(tool["tool"]) or (
        f"{effect_label(effect)} {humanize(tool['tool'])}. "
        f"Reserves {spec['reserveType']} (POST {spec['reservePath']}), uploads the file parts to Apple's "
        f"signed URLs, then commits with an MD5 sourceFileChecksum (PATCH {spec['commitPath']}). "
        f"If commit fails, the reservation is deleted."
    )
    return {
        "name": tool["tool"],
        "worker": worker,
        "kind": kind,
        "effect": effect,
        "description": description,
        "upload": spec,
        "fields": fields,
    }, None


def main() -> None:
    if not TOOLS_DIR.is_dir():
        raise SystemExit(f"Reference manifest not found at {TOOLS_DIR}")
    tools: list[dict] = []
    omitted: list[dict] = []
    for path in sorted(TOOLS_DIR.glob("*.json")):
        document = json.loads(path.read_text())
        worker = document["workerKey"]
        for tool in document["tools"]:
            kind = tool.get("kind")
            if kind == "direct":
                converted, reason = convert_direct(worker, tool)
            elif is_upload(tool):
                converted, reason = convert_upload(worker, tool)
            else:
                converted, reason = None, f"{kind} workflow was not ported"
            if converted is None:
                omitted.append(
                    {
                        "name": tool["tool"],
                        "worker": worker,
                        "kind": kind,
                        "effect": tool.get("effect"),
                        "reason": reason,
                    }
                )
            else:
                tools.append(converted)
    existing = {tool["name"] for tool in tools}
    for extra in extra_tools():
        if extra["name"] in existing:
            raise SystemExit(f"extra tool collides with {extra['name']}")
        extra["description"] = describe(
            extra["name"],
            extra["effect"],
            extra["operation"]["method"],
            extra["operation"]["path"],
            extra["fields"],
        )
        tools.append(extra)
    workflow_names = {
        "analytics_app_summary",
        "analytics_check_snapshot_status",
        "analytics_download_segment",
        "apps_get_metadata",
        "apps_list_localizations",
        "apps_search",
        "apps_update_metadata",
        "screenshots_create_preview_set",
        "screenshots_create_set",
        "screenshots_delete_preview_set",
        "screenshots_delete_set",
        "screenshots_list_preview_sets",
        "screenshots_list_sets",
        "screenshots_reorder",
        "screenshots_reorder_previews",
        "reviews_get_response",
        "beta_app_get_submission",
        "beta_app_list_submissions",
        "builds_set_beta_localization",
        "app_versions_release",
        "app_versions_set_review_details",
        "app_versions_submit_for_review",
        "app_versions_update_age_rating",
        "asc_doctor",
        "asc_auth_status",
    }
    shipped = {tool["name"] for tool in tools} | workflow_names
    omitted = [item for item in omitted if item["name"] not in shipped]
    tools.sort(key=lambda item: (item["worker"], item["name"]))
    catalog = {
        "source": {
            "derivedFrom": "https://github.com/zelentsov-dev/asc-mcp",
            "license": "MIT",
            "copyright": "Copyright (c) 2025 Aleksei Zelentsov",
            "note": "Tool names, operation ids, paths, and input bindings are adapted from asc-mcp.",
        },
        "tools": tools,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(catalog, indent=2) + "\n")
    by_worker: dict[str, list[dict]] = defaultdict(list)
    for item in omitted:
        by_worker[item["worker"]].append(item)
    lines = [
        "# Tools deliberately not ported",
        "",
        "These asc-mcp tools are not exposed. Priority compound workflows (metadata,",
        "screenshots, review submission, sales reports) are implemented separately and",
        "are not listed here. Asset-library preflight, Xcode Cloud deletion receipts,",
        "inline price schedules, multi-company switching, and the local webhook receiver",
        "are omitted so this server never sends a half-built JSON:API document.",
        "",
    ]
    for worker in sorted(by_worker):
        lines.append(f"## {worker}")
        lines.append("")
        for item in by_worker[worker]:
            lines.append(f"- `{item['name']}` ({item['kind']}, {item['effect']}): {item['reason']}")
        lines.append("")
    OMITTED.parent.mkdir(parents=True, exist_ok=True)
    OMITTED.write_text("\n".join(lines))
    counts: dict[str, int] = defaultdict(int)
    kinds: dict[str, int] = defaultdict(int)
    for tool in tools:
        counts[tool["worker"]] += 1
        kinds[tool["kind"]] += 1
    print(f"tools {len(tools)} omitted {len(omitted)}")
    print("kinds", dict(kinds))
    for worker in sorted(counts):
        print(f"{worker:24} {counts[worker]}")


if __name__ == "__main__":
    main()
