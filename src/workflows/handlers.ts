import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { assertSafeId, asIdList } from "../jsonapi/body.js";
import { assertUploadHost } from "../executor/uploads.js";
import { parseTsv, summarizeRows } from "../executor/reports.js";
import { isJsonObject, requireClient, type ToolContext } from "../context.js";
import { ToolError, type JsonObject } from "../types.js";
import { AGE_ATTRIBUTES, REVIEW_ATTRIBUTES } from "./catalog.js";

export type WorkflowHandler = (args: Record<string, unknown>, ctx: ToolContext) => Promise<JsonObject>;

export const workflowHandlers: Record<string, WorkflowHandler> = {
  asc_doctor: doctor,
  asc_auth_status: authStatus,
  apps_search: searchApps,
  apps_list_localizations: listVersionLocalizations,
  apps_get_metadata: getMetadata,
  apps_update_metadata: updateMetadata,
  screenshots_create_set: (args, ctx) => createSet(args, ctx, "screenshot"),
  screenshots_create_preview_set: (args, ctx) => createSet(args, ctx, "preview"),
  screenshots_list_sets: (args, ctx) => listSets(args, ctx, "screenshot"),
  screenshots_list_preview_sets: (args, ctx) => listSets(args, ctx, "preview"),
  screenshots_delete_set: (args, ctx) => deleteSet(args, ctx, "appScreenshotSets"),
  screenshots_delete_preview_set: (args, ctx) => deleteSet(args, ctx, "appPreviewSets"),
  screenshots_reorder: (args, ctx) => reorder(args, ctx, "appScreenshotSets", "appScreenshots", "screenshot_ids"),
  screenshots_reorder_previews: (args, ctx) => reorder(args, ctx, "appPreviewSets", "appPreviews", "preview_ids"),
  reviews_get_response: getReviewResponse,
  analytics_check_snapshot_status: checkSnapshot,
  analytics_download_segment: downloadSegment,
  analytics_app_summary: appSummary,
  app_versions_submit_for_review: submitForReview,
  app_versions_release: releaseVersion,
  app_versions_set_review_details: setReviewDetails,
  app_versions_update_age_rating: updateAgeRating,
  beta_app_get_submission: getBetaSubmission,
  beta_app_list_submissions: listBetaSubmissions,
  builds_set_beta_localization: setBetaLocalization,
};

async function doctor(_args: Record<string, unknown>, ctx: ToolContext): Promise<JsonObject> {
  let auth: JsonObject;
  try {
    auth = ctx.describeAuth();
  } catch (error) {
    return { ok: false, ...(error instanceof ToolError ? error.payload : { message: String(error) }) };
  }
  try {
    const live = await ctx.liveCheck();
    return { ok: true, auth, live };
  } catch (error) {
    return {
      ok: false,
      auth,
      live: error instanceof ToolError ? error.payload : { message: String(error) },
    };
  }
}

async function authStatus(_args: Record<string, unknown>, ctx: ToolContext): Promise<JsonObject> {
  try {
    return { ok: true, ...ctx.describeAuth() };
  } catch (error) {
    if (error instanceof ToolError) {
      return { ok: false, ...error.payload };
    }
    throw error;
  }
}

async function searchApps(args: Record<string, unknown>, ctx: ToolContext): Promise<JsonObject> {
  const query = new URLSearchParams();
  if (typeof args.query === "string" && args.query) query.set("filter[name]", args.query);
  if (typeof args.bundle_id === "string" && args.bundle_id) query.set("filter[bundleId]", args.bundle_id);
  query.set("limit", stringValue(args.limit) ?? "20");
  const result = await get(ctx, `/v1/apps?${query.toString()}`);
  return { ok: true, endpoint: "GET /v1/apps", ...result };
}

async function listVersionLocalizations(args: Record<string, unknown>, ctx: ToolContext): Promise<JsonObject> {
  const version = await resolveVersion(args, ctx);
  const query = new URLSearchParams({ limit: "200" });
  if (typeof args.locale === "string" && args.locale) query.set("filter[locale]", args.locale);
  const endpoint = `/v1/appStoreVersions/${version.id}/appStoreVersionLocalizations?${query.toString()}`;
  const result = await get(ctx, endpoint);
  return { ok: true, endpoint: "GET /v1/appStoreVersions/{id}/appStoreVersionLocalizations", version_id: version.id, ...result };
}

async function getMetadata(args: Record<string, unknown>, ctx: ToolContext): Promise<JsonObject> {
  const version = await resolveVersion(args, ctx);
  const full = await get(ctx, `/v1/appStoreVersions/${version.id}`);
  const query = new URLSearchParams({ limit: "200" });
  if (typeof args.locale === "string" && args.locale) query.set("filter[locale]", args.locale);
  const localizations = await get(ctx, `/v1/appStoreVersions/${version.id}/appStoreVersionLocalizations?${query.toString()}`);
  const items = Array.isArray(localizations.data) ? localizations.data.filter(isJsonObject) : [];
  let media: JsonObject[] | undefined;
  if (args.include_media === true) {
    media = [];
    for (const item of items.slice(0, 20)) {
      const id = stringValue(item.id);
      if (!id) continue;
      const screenshots = await get(ctx, `/v1/appStoreVersionLocalizations/${id}/appScreenshotSets?limit=50`);
      const previews = await get(ctx, `/v1/appStoreVersionLocalizations/${id}/appPreviewSets?limit=50`);
      media.push({ localization_id: id, screenshot_sets: screenshots.data, preview_sets: previews.data });
    }
  }
  return {
    ok: true,
    endpoint: "GET /v1/appStoreVersions/{id}/appStoreVersionLocalizations",
    version: full.data,
    localizations: localizations.data,
    media,
  };
}

async function updateMetadata(args: Record<string, unknown>, ctx: ToolContext): Promise<JsonObject> {
  const attributes: JsonObject = {};
  for (const [name, apple] of [
    ["description", "description"],
    ["keywords", "keywords"],
    ["promotional_text", "promotionalText"],
    ["whats_new", "whatsNew"],
    ["marketing_url", "marketingUrl"],
    ["support_url", "supportUrl"],
  ] as const) {
    if (args[name] !== undefined) attributes[apple] = args[name];
  }
  if (Object.keys(attributes).length === 0) {
    throw rejected("Provide at least one version localization field to update.");
  }
  let localizationId = stringValue(args.localization_id);
  if (!localizationId) {
    const versionId = stringValue(args.version_id);
    const locale = stringValue(args.locale);
    if (!versionId || !locale) {
      throw rejected("Provide localization_id, or version_id and locale.");
    }
    assertSafeId(versionId, "version_id");
    const listed = await get(ctx, `/v1/appStoreVersions/${versionId}/appStoreVersionLocalizations?filter[locale]=${encodeURIComponent(locale)}&limit=10`);
    const match = (Array.isArray(listed.data) ? listed.data : []).find((item) => isJsonObject(item) && resourceLocale(item) === locale);
    if (!isJsonObject(match) || typeof match.id !== "string") {
      throw rejected(`No ${locale} version localization exists yet. Create it with apps_create_localization.`);
    }
    localizationId = match.id;
  }
  assertSafeId(localizationId, "localization_id");
  const result = await send(ctx, "PATCH", `/v1/appStoreVersionLocalizations/${localizationId}`, {
    data: { type: "appStoreVersionLocalizations", id: localizationId, attributes },
  });
  verifyResource(result, "appStoreVersionLocalizations", localizationId);
  return { ok: true, write_outcome: "committed", operationCommitState: "committed", retrySafe: false, endpoint: "PATCH /v1/appStoreVersionLocalizations/{id}", ...result };
}

async function createSet(args: Record<string, unknown>, ctx: ToolContext, kind: "screenshot" | "preview"): Promise<JsonObject> {
  const parent = oneParent(args);
  const attribute = kind === "screenshot" ? "screenshotDisplayType" : "previewType";
  const value = stringValue(kind === "screenshot" ? args.display_type : args.preview_type);
  if (!value) throw rejected(kind === "screenshot" ? "display_type is required." : "preview_type is required.");
  const type = kind === "screenshot" ? "appScreenshotSets" : "appPreviewSets";
  const result = await send(ctx, "POST", `/v1/${type}`, {
    data: {
      type,
      attributes: { [attribute]: value },
      relationships: { [parent.relationship]: { data: { type: parent.type, id: parent.id } } },
    },
  });
  verifyResource(result, type);
  return { ok: true, write_outcome: "committed", operationCommitState: "committed", retrySafe: false, endpoint: `POST /v1/${type}`, ...result };
}

async function listSets(args: Record<string, unknown>, ctx: ToolContext, kind: "screenshot" | "preview"): Promise<JsonObject> {
  const parent = oneParent(args);
  const relation = kind === "screenshot" ? "appScreenshotSets" : "appPreviewSets";
  const filterName = kind === "screenshot" ? "filter[screenshotDisplayType]" : "filter[previewType]";
  const filterValue = kind === "screenshot" ? args.display_types : args.preview_types;
  const query = new URLSearchParams({ limit: "50" });
  if (filterValue !== undefined) query.set(filterName, Array.isArray(filterValue) ? filterValue.join(",") : String(filterValue));
  const endpoint = `/v1/${parent.type}/${parent.id}/${relation}?${query.toString()}`;
  const result = await get(ctx, endpoint);
  return { ok: true, endpoint: `GET /v1/${parent.type}/{id}/${relation}`, ...result };
}

async function deleteSet(args: Record<string, unknown>, ctx: ToolContext, type: string): Promise<JsonObject> {
  const id = stringValue(args.set_id);
  if (!id) throw rejected("set_id is required.");
  assertSafeId(id, "set_id");
  await send(ctx, "DELETE", `/v1/${type}/${id}`);
  return { ok: true, write_outcome: "committed", operationCommitState: "committed", retrySafe: false, deleted_id: id, endpoint: `DELETE /v1/${type}/{id}` };
}

async function reorder(args: Record<string, unknown>, ctx: ToolContext, setType: string, itemType: string, field: string): Promise<JsonObject> {
  const id = stringValue(args.set_id);
  if (!id) throw rejected("set_id is required.");
  assertSafeId(id, "set_id");
  const ids = asIdList(args[field], field);
  const result = await send(ctx, "PATCH", `/v1/${setType}/${id}/relationships/${itemType}`, {
    data: ids.map((item) => ({ type: itemType, id: item })),
  });
  return { ok: true, write_outcome: "committed", operationCommitState: "committed", retrySafe: false, endpoint: `PATCH /v1/${setType}/{id}/relationships/${itemType}`, status: result.status };
}

async function getReviewResponse(args: Record<string, unknown>, ctx: ToolContext): Promise<JsonObject> {
  const id = stringValue(args.review_id);
  if (!id) throw rejected("review_id is required.");
  assertSafeId(id, "review_id");
  const found = await getOptional(ctx, `/v1/customerReviews/${id}/response`);
  return { ok: true, endpoint: "GET /v1/customerReviews/{id}/response", response: found?.data ?? null };
}

async function checkSnapshot(args: Record<string, unknown>, ctx: ToolContext): Promise<JsonObject> {
  const id = stringValue(args.request_id);
  if (!id) throw rejected("request_id is required.");
  assertSafeId(id, "request_id");
  const query = new URLSearchParams({ limit: "20" });
  if (typeof args.category === "string" && args.category) query.set("filter[category]", args.category);
  if (typeof args.name === "string" && args.name) query.set("filter[name]", args.name);
  const reports = await get(ctx, `/v1/analyticsReportRequests/${id}/reports?${query.toString()}`);
  const items = (Array.isArray(reports.data) ? reports.data : []).filter(isJsonObject).slice(0, 5);
  const instances = [];
  for (const report of items) {
    if (typeof report.id !== "string") continue;
    const listed = await get(ctx, `/v1/analyticsReports/${report.id}/instances?limit=10`);
    instances.push({ report_id: report.id, instances: listed.data });
  }
  return { ok: true, reports: reports.data, instances };
}

async function downloadSegment(args: Record<string, unknown>, ctx: ToolContext): Promise<JsonObject> {
  const id = stringValue(args.segment_id);
  if (!id) throw rejected("segment_id is required.");
  assertSafeId(id, "segment_id");
  const segment = await get(ctx, `/v1/analyticsReportSegments/${id}`);
  const data = isJsonObject(segment.data) ? segment.data : undefined;
  const attributes = data && isJsonObject(data.attributes) ? data.attributes : {};
  const url = stringValue(attributes.url);
  if (!url) {
    return { ok: true, segment: segment.data, message: "Segment has no download URL yet." };
  }
  assertUploadHost(url, ctx.clientBase);
  const client = requireClient(ctx);
  const downloaded = await client.call({
    method: "GET",
    path: url,
    auth: new URL(url).hostname === new URL(ctx.clientBase).hostname,
    mutation: false,
    accept: "*/*",
    timeoutMs: 120_000,
  });
  let body = downloaded.body;
  if (body.length >= 2 && body[0] === 0x1f && body[1] === 0x8b) {
    body = Buffer.from(gunzipSync(body));
  }
  const checksum = stringValue(attributes.checksum);
  const md5 = createHash("md5").update(body).digest("hex");
  const text = body.toString("utf8");
  return {
    ok: true,
    segment_id: id,
    byteLength: body.length,
    md5,
    appleChecksum: checksum ?? null,
    checksumMatches: checksum ? checksum === md5 : null,
    truncated: text.length > 100_000,
    text: text.slice(0, 100_000),
  };
}

async function appSummary(args: Record<string, unknown>, ctx: ToolContext): Promise<JsonObject> {
  const report = await workflowHandlersRequiredReport(args, ctx);
  const totals = summarizeRows(report.rows);
  return {
    ok: true,
    endpoint: "GET /v1/salesReports",
    report_date: args.report_date,
    rowCount: report.rows.length,
    units: totals.Units ?? totals.units ?? 0,
    developerProceeds: totals["Developer Proceeds"] ?? 0,
    totals,
  };
}

async function workflowHandlersRequiredReport(args: Record<string, unknown>, ctx: ToolContext): Promise<{ rows: Record<string, string>[] }> {
  const vendor = stringValue(args.vendor_number) ?? ctx.vendorNumber;
  const date = stringValue(args.report_date);
  if (!vendor || !date) throw rejected("report_date and vendor_number (or ASC_VENDOR_NUMBER) are required.");
  const query = new URLSearchParams({
    "filter[vendorNumber]": vendor,
    "filter[reportType]": "SALES",
    "filter[reportSubType]": "SUMMARY",
    "filter[frequency]": "DAILY",
    "filter[reportDate]": date,
    "filter[version]": "1_0",
  });
  const client = requireClient(ctx);
  const result = await client.call({
    method: "GET",
    path: `/v1/salesReports?${query.toString()}`,
    accept: "application/a-gzip",
    mutation: false,
  });
  const parsed = parseTsv(result.body.toString("utf8"));
  const appId = stringValue(args.app_id);
  const rows = appId ? parsed.rows.filter((row) => Object.values(row).includes(appId)) : parsed.rows;
  return { rows };
}

async function submitForReview(args: Record<string, unknown>, ctx: ToolContext): Promise<JsonObject> {
  const versionId = stringValue(args.version_id);
  if (!versionId) throw rejected("version_id is required.");
  assertSafeId(versionId, "version_id");
  const version = await get(ctx, `/v1/appStoreVersions/${versionId}`);
  const versionData = isJsonObject(version.data) ? version.data : undefined;
  const relationships = versionData && isJsonObject(versionData.relationships) ? versionData.relationships : {};
  const appRel = isJsonObject(relationships.app) && isJsonObject(relationships.app.data) ? relationships.app.data : undefined;
  const appId = stringValue(args.app_id) ?? stringValue(appRel?.id);
  const attributes = versionData && isJsonObject(versionData.attributes) ? versionData.attributes : {};
  const platform = stringValue(args.platform) ?? stringValue(attributes.platform);
  if (!appId || !platform) throw rejected("The version did not include an app id and platform.");
  if (args.app_id && appRel?.id && args.app_id !== appRel.id) {
    throw rejected("app_id does not match the version's app.");
  }
  let submissionId: string | undefined;
  let itemId: string | undefined;
  try {
    const submission = await send(ctx, "POST", "/v1/reviewSubmissions", {
      data: {
        type: "reviewSubmissions",
        attributes: { platform },
        relationships: { app: { data: { type: "apps", id: appId } } },
      },
    });
    submissionId = resourceId(submission, "reviewSubmissions");
    const item = await send(ctx, "POST", "/v1/reviewSubmissionItems", {
      data: {
        type: "reviewSubmissionItems",
        relationships: {
          reviewSubmission: { data: { type: "reviewSubmissions", id: submissionId } },
          appStoreVersion: { data: { type: "appStoreVersions", id: versionId } },
        },
      },
    });
    itemId = resourceId(item, "reviewSubmissionItems");
    const submitted = await send(ctx, "PATCH", `/v1/reviewSubmissions/${submissionId}`, {
      data: { type: "reviewSubmissions", id: submissionId, attributes: { submitted: true } },
    });
    verifyResource(submitted, "reviewSubmissions", submissionId);
    return {
      ok: true,
      write_outcome: "committed",
      operationCommitState: "committed",
      retrySafe: false,
      submission_id: submissionId,
      item_id: itemId,
      response: submitted.data,
    };
  } catch (error) {
    if (!submissionId) throw error;
    throw new ToolError({
      ok: false,
      message: "The review submission was created, but a later step did not verify. The outcome is committed_unverified. Inspect the submission before retrying.",
      write_outcome: "committed_unverified",
      operationCommitState: "committed_unverified",
      retrySafe: false,
      submission_id: submissionId,
      item_id: itemId ?? null,
      cause: error instanceof ToolError ? error.payload : { message: String(error) },
    });
  }
}

async function releaseVersion(args: Record<string, unknown>, ctx: ToolContext): Promise<JsonObject> {
  const versionId = stringValue(args.version_id);
  const expected = stringValue(args.confirm_version_string);
  if (!versionId || !expected) throw rejected("version_id and confirm_version_string are required.");
  assertSafeId(versionId, "version_id");
  const version = await get(ctx, `/v1/appStoreVersions/${versionId}`);
  const attributes = isJsonObject(version.data) && isJsonObject(version.data.attributes) ? version.data.attributes : {};
  if (attributes.versionString !== expected) {
    throw rejected(`confirm_version_string must equal the live version string (${String(attributes.versionString ?? "")}). No release request was sent.`);
  }
  const result = await send(ctx, "POST", "/v1/appStoreVersionReleaseRequests", {
    data: {
      type: "appStoreVersionReleaseRequests",
      relationships: { appStoreVersion: { data: { type: "appStoreVersions", id: versionId } } },
    },
  });
  verifyResource(result, "appStoreVersionReleaseRequests");
  return { ok: true, write_outcome: "committed", operationCommitState: "committed", retrySafe: false, endpoint: "POST /v1/appStoreVersionReleaseRequests", ...result };
}

async function setReviewDetails(args: Record<string, unknown>, ctx: ToolContext): Promise<JsonObject> {
  const versionId = stringValue(args.version_id);
  if (!versionId) throw rejected("version_id is required.");
  assertSafeId(versionId, "version_id");
  const attributes: JsonObject = {};
  for (const [name, apple] of Object.entries(REVIEW_ATTRIBUTES)) {
    if (args[name] !== undefined) attributes[apple] = args[name];
  }
  if (Object.keys(attributes).length === 0) throw rejected("Provide at least one review detail field.");
  const existing = await getOptional(ctx, `/v1/appStoreVersions/${versionId}/appStoreReviewDetail`);
  const existingId = existing && isJsonObject(existing.data) ? stringValue(existing.data.id) : undefined;
  const result = existingId
    ? await send(ctx, "PATCH", `/v1/appStoreReviewDetails/${existingId}`, {
      data: { type: "appStoreReviewDetails", id: existingId, attributes },
    })
    : await send(ctx, "POST", "/v1/appStoreReviewDetails", {
      data: {
        type: "appStoreReviewDetails",
        attributes,
        relationships: { appStoreVersion: { data: { type: "appStoreVersions", id: versionId } } },
      },
    });
  verifyResource(result, "appStoreReviewDetails", existingId);
  return { ok: true, write_outcome: "committed", operationCommitState: "committed", retrySafe: false, ...result };
}

async function updateAgeRating(args: Record<string, unknown>, ctx: ToolContext): Promise<JsonObject> {
  let appInfoId = stringValue(args.app_info_id);
  if (!appInfoId) {
    const versionId = stringValue(args.version_id);
    if (!versionId) throw rejected("Provide version_id or app_info_id.");
    assertSafeId(versionId, "version_id");
    const version = await get(ctx, `/v1/appStoreVersions/${versionId}`);
    const appRel = isJsonObject(version.data) && isJsonObject(version.data.relationships) && isJsonObject(version.data.relationships.app)
      ? version.data.relationships.app
      : undefined;
    const appId = isJsonObject(appRel?.data) ? stringValue(appRel.data.id) : undefined;
    if (!appId) throw rejected("The version did not include an app relationship.");
    const infos = await get(ctx, `/v1/apps/${appId}/appInfos?limit=20`);
    const items = (Array.isArray(infos.data) ? infos.data : []).filter(isJsonObject);
    const editable = items.find((item) => isJsonObject(item.attributes) && item.attributes.state === "PREPARE_FOR_SUBMISSION") ?? items[0];
    appInfoId = editable ? stringValue(editable.id) : undefined;
  }
  if (!appInfoId) throw rejected("No app info was found for the age rating declaration.");
  assertSafeId(appInfoId, "app_info_id");
  const declaration = await get(ctx, `/v1/appInfos/${appInfoId}/ageRatingDeclaration`);
  const declarationId = isJsonObject(declaration.data) ? stringValue(declaration.data.id) : undefined;
  if (!declarationId) throw rejected("Apple did not return an age rating declaration.");
  const attributes: JsonObject = {};
  for (const [name, apple] of Object.entries(AGE_ATTRIBUTES)) {
    if (args[name] !== undefined) attributes[apple] = args[name];
  }
  if (Object.keys(attributes).length === 0) throw rejected("Provide at least one age rating field.");
  const result = await send(ctx, "PATCH", `/v1/ageRatingDeclarations/${declarationId}`, {
    data: { type: "ageRatingDeclarations", id: declarationId, attributes },
  });
  verifyResource(result, "ageRatingDeclarations", declarationId);
  return { ok: true, write_outcome: "committed", operationCommitState: "committed", retrySafe: false, app_info_id: appInfoId, ...result };
}

async function getBetaSubmission(args: Record<string, unknown>, ctx: ToolContext): Promise<JsonObject> {
  const id = stringValue(args.submission_id);
  if (!id) throw rejected("submission_id is required.");
  assertSafeId(id, "submission_id");
  const result = await get(ctx, `/v1/betaAppReviewSubmissions/${id}?include=build`);
  return { ok: true, endpoint: "GET /v1/betaAppReviewSubmissions/{id}", ...result };
}

async function listBetaSubmissions(args: Record<string, unknown>, ctx: ToolContext): Promise<JsonObject> {
  const query = new URLSearchParams({ limit: stringValue(args.limit) ?? "20", include: "build" });
  if (typeof args.build_id === "string" && args.build_id) {
    assertSafeId(args.build_id, "build_id");
    query.set("filter[build]", args.build_id);
  }
  const result = await get(ctx, `/v1/betaAppReviewSubmissions?${query.toString()}`);
  return { ok: true, endpoint: "GET /v1/betaAppReviewSubmissions", ...result };
}

async function setBetaLocalization(args: Record<string, unknown>, ctx: ToolContext): Promise<JsonObject> {
  const buildId = stringValue(args.build_id);
  const locale = stringValue(args.locale);
  if (!buildId || !locale || args.whats_new === undefined) throw rejected("build_id, locale, and whats_new are required.");
  assertSafeId(buildId, "build_id");
  const existing = await get(ctx, `/v1/builds/${buildId}/betaBuildLocalizations?limit=200`);
  const match = (Array.isArray(existing.data) ? existing.data : []).find((item) => isJsonObject(item) && resourceLocale(item) === locale);
  const attributes = { whatsNew: args.whats_new };
  const result = isJsonObject(match) && typeof match.id === "string"
    ? await send(ctx, "PATCH", `/v1/betaBuildLocalizations/${match.id}`, {
      data: { type: "betaBuildLocalizations", id: match.id, attributes },
    })
    : await send(ctx, "POST", "/v1/betaBuildLocalizations", {
      data: {
        type: "betaBuildLocalizations",
        attributes: { locale, ...attributes },
        relationships: { build: { data: { type: "builds", id: buildId } } },
      },
    });
  verifyResource(result, "betaBuildLocalizations");
  return { ok: true, write_outcome: "committed", operationCommitState: "committed", retrySafe: false, ...result };
}

async function resolveVersion(args: Record<string, unknown>, ctx: ToolContext): Promise<{ id: string }> {
  const versionId = stringValue(args.version_id);
  if (versionId) {
    assertSafeId(versionId, "version_id");
    if (typeof args.app_id === "string" && args.app_id) {
      const version = await get(ctx, `/v1/appStoreVersions/${versionId}`);
      const owner = isJsonObject(version.data) && isJsonObject(version.data.relationships) && isJsonObject(version.data.relationships.app) && isJsonObject(version.data.relationships.app.data)
        ? version.data.relationships.app.data.id
        : undefined;
      if (owner && owner !== args.app_id) throw rejected("version_id does not belong to app_id.");
    }
    return { id: versionId };
  }
  const appId = stringValue(args.app_id);
  if (!appId) throw rejected("Provide version_id or app_id.");
  assertSafeId(appId, "app_id");
  const listed = await get(ctx, `/v1/apps/${appId}/appStoreVersions?limit=200`);
  let items = (Array.isArray(listed.data) ? listed.data : []).filter(isJsonObject);
  if (typeof args.platform === "string") items = items.filter((item) => isJsonObject(item.attributes) && item.attributes.platform === args.platform);
  if (typeof args.version_string === "string") items = items.filter((item) => isJsonObject(item.attributes) && item.attributes.versionString === args.version_string);
  if (typeof args.version_state === "string") items = items.filter((item) => isJsonObject(item.attributes) && item.attributes.appVersionState === args.version_state);
  if (items.length === 0) throw rejected("No App Store version matched.");
  const preferred = items.find((item) => isJsonObject(item.attributes) && item.attributes.appVersionState === "PREPARE_FOR_SUBMISSION") ?? items[0];
  if (!isJsonObject(preferred) || typeof preferred.id !== "string") throw rejected("No App Store version matched.");
  return { id: preferred.id };
}

function oneParent(args: Record<string, unknown>): { id: string; relationship: string; type: string } {
  const candidates = [
    ["app_store_version_localization_id", "appStoreVersionLocalization", "appStoreVersionLocalizations"],
    ["localization_id", "appStoreVersionLocalization", "appStoreVersionLocalizations"],
    ["custom_product_page_localization_id", "appCustomProductPageLocalization", "appCustomProductPageLocalizations"],
    ["treatment_localization_id", "appStoreVersionExperimentTreatmentLocalization", "appStoreVersionExperimentTreatmentLocalizations"],
  ] as const;
  const found = candidates.flatMap(([field, relationship, type]) => {
    const id = stringValue(args[field]);
    return id ? [{ field, id, relationship, type }] : [];
  });
  const unique = [...new Map(found.map((item) => [item.id + item.type, item])).values()];
  if (unique.length !== 1) {
    throw rejected("Provide exactly one localization parent id.");
  }
  assertSafeId(unique[0].id, unique[0].field);
  return unique[0];
}

async function get(ctx: ToolContext, path: string): Promise<JsonObject> {
  const result = await requireClient(ctx).call({ method: "GET", path, mutation: false });
  return isJsonObject(result.json) ? result.json : {};
}

async function getOptional(ctx: ToolContext, path: string): Promise<JsonObject | null> {
  try {
    return await get(ctx, path);
  } catch (error) {
    if (error instanceof ToolError && error.payload.status === 404) return null;
    throw error;
  }
}

async function send(ctx: ToolContext, method: string, path: string, json?: unknown): Promise<JsonObject & { status?: number }> {
  const result = await requireClient(ctx).call({ method, path, json, mutation: method !== "GET" });
  const body = isJsonObject(result.json) ? result.json : {};
  return { ...body, status: result.status };
}

function verifyResource(result: JsonObject, type: string, id?: string): void {
  if (result.status === 204 || result.status === 202) {
    return;
  }
  const data = isJsonObject(result.data) ? result.data : undefined;
  if (!data || typeof data.id !== "string" || data.type !== type || (id && data.id !== id)) {
    throw new ToolError({
      ok: false,
      message: `Apple accepted the write, but the response was committed_unverified (expected ${type}${id ? ` ${id}` : ""}). Inspect the target before retrying.`,
      write_outcome: "committed_unverified",
      operationCommitState: "committed_unverified",
      retrySafe: false,
      response: result,
    });
  }
}

function resourceId(result: JsonObject, type: string): string {
  verifyResource(result, type);
  return (result.data as JsonObject).id as string;
}

function resourceLocale(resource: JsonObject): string | undefined {
  return isJsonObject(resource.attributes) ? stringValue(resource.attributes.locale) : undefined;
}

function stringValue(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function rejected(message: string): ToolError {
  return new ToolError({ ok: false, message, write_outcome: "rejected", operationCommitState: "rejected", retrySafe: true });
}
