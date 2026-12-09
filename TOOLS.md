# App Store Connect MCP tools (493)

## accessibility (6)

- `accessibility_create` — write; POST /v1/accessibilityDeclarations
  [WRITE] Mutating. accessibility create. Apple POST /v1/accessibilityDeclarations. Fields: app_id, device_family, supports_audio_descriptions, supports_captions, supports_dark_interface, supports_differentiate_without_color_alone, supports_larger_text, supports_reduced_motion, supports_sufficient_contrast, supports_voice_control.
- `accessibility_delete` — destructive; DELETE /v1/accessibilityDeclarations/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. accessibility delete. Apple DELETE /v1/accessibilityDeclarations/{id}. Fields: declaration_id.
- `accessibility_get` — read; GET /v1/accessibilityDeclarations/{id}
  [READ] accessibility get. Apple GET /v1/accessibilityDeclarations/{id}. Fields: declaration_id, fields. Pagination: next_url, or follow_pages from 1 to 10.
- `accessibility_list` — read; GET /v1/apps/{id}/accessibilityDeclarations
  [READ] accessibility list. Apple GET /v1/apps/{id}/accessibilityDeclarations. Fields: app_id, device_family, state, fields, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `accessibility_list_relationships` — read; GET /v1/apps/{id}/relationships/accessibilityDeclarations
  [READ] accessibility list relationships. Apple GET /v1/apps/{id}/relationships/accessibilityDeclarations. Fields: app_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `accessibility_update` — write; PATCH /v1/accessibilityDeclarations/{id}
  [WRITE] Mutating. accessibility update. Apple PATCH /v1/accessibilityDeclarations/{id}. Fields: declaration_id, publish, supports_audio_descriptions, supports_captions, supports_dark_interface, supports_differentiate_without_color_alone, supports_larger_text, supports_reduced_motion, supports_sufficient_contrast, supports_voice_control.

## analytics (12)

- `analytics_create_report_request` — write; POST /v1/analyticsReportRequests
  [WRITE] Mutating. Create an analytics report request for an app (POST /v1/analyticsReportRequests). access_type is ONGOING or ONE_TIME_SNAPSHOT.
- `analytics_financial_report` — read; GET /v1/financeReports
  [READ] Download a finance report (GET /v1/financeReports) as gzip TSV, decompress it, and parse rows. Requires vendor_number (or ASC_VENDOR_NUMBER), report_type (FINANCIAL), report_date (YYYY-MM), and region_code. summary_only returns column totals; limit caps returned rows.
- `analytics_get_instance` — read; GET /v1/analyticsReportInstances/{id}
  [READ] analytics get instance. Apple GET /v1/analyticsReportInstances/{id}. Fields: instance_id. Pagination: next_url, or follow_pages from 1 to 10.
- `analytics_get_report` — read; GET /v1/analyticsReports/{id}
  [READ] analytics get report. Apple GET /v1/analyticsReports/{id}. Fields: report_id. Pagination: next_url, or follow_pages from 1 to 10.
- `analytics_list_instances` — read; GET /v1/analyticsReports/{id}/instances
  [READ] List instances of an analytics report (GET /v1/analyticsReports/{id}/instances).
- `analytics_list_report_requests` — read; GET /v1/apps/{id}/analyticsReportRequests
  [READ] List analytics report requests for an app (GET /v1/apps/{id}/analyticsReportRequests).
- `analytics_list_reports` — read; GET /v1/analyticsReportRequests/{id}/reports
  [READ] List reports inside an analytics report request (GET /v1/analyticsReportRequests/{id}/reports).
- `analytics_list_segments` — read; GET /v1/analyticsReportInstances/{id}/segments
  [READ] List downloadable segments of an analytics report instance (GET /v1/analyticsReportInstances/{id}/segments). Use analytics_download_segment to fetch one.
- `analytics_sales_report` — read; GET /v1/salesReports
  [READ] Download a sales report (GET /v1/salesReports) as gzip TSV, decompress it, and parse rows. Typical ASO/sales query: report_type SALES, report_sub_type SUMMARY, frequency DAILY, version 1_0, report_date YYYY-MM-DD. vendor_number falls back to ASC_VENDOR_NUMBER. app_id filters parsed rows. summary_only aggregates numeric columns.
- `analytics_check_snapshot_status` — read; workflow
  [READ] Check an analytics report request by listing its reports (GET /v1/analyticsReportRequests/{id}/reports) and the instances of the first matching reports.
- `analytics_download_segment` — read; workflow
  [READ] Download one analytics report segment. Reads GET /v1/analyticsReportSegments/{id}, then fetches attributes.url from Apple's CDN and gunzips it when needed. The response is truncated for the model.
- `analytics_app_summary` — read; workflow
  [READ] Download the daily sales summary for one date (GET /v1/salesReports, SALES/SUMMARY/DAILY/1_0) and total Units and Developer Proceeds. Optional app_id filters rows.

## app_events (9)

- `app_events_create` — write; POST /v1/appEvents
  [WRITE] Mutating. app events create. Apple POST /v1/appEvents. Fields: app_id, reference_name, badge, deep_link, purchase_requirement, primary_locale, priority, purpose, territory_schedules.
- `app_events_create_localization` — write; POST /v1/appEventLocalizations
  [WRITE] Mutating. app events create localization. Apple POST /v1/appEventLocalizations. Fields: event_id, locale, name, short_description, long_description.
- `app_events_delete` — destructive; DELETE /v1/appEvents/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. app events delete. Apple DELETE /v1/appEvents/{id}. Fields: event_id.
- `app_events_delete_localization` — destructive; DELETE /v1/appEventLocalizations/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. app events delete localization. Apple DELETE /v1/appEventLocalizations/{id}. Fields: localization_id.
- `app_events_get` — read; GET /v1/appEvents/{id}
  [READ] app events get. Apple GET /v1/appEvents/{id}. Fields: event_id, include, localizations_limit. Pagination: next_url, or follow_pages from 1 to 10.
- `app_events_list` — read; GET /v1/apps/{id}/appEvents
  [READ] app events list. Apple GET /v1/apps/{id}/appEvents. Fields: app_id, event_states, event_ids, include, limit, localizations_limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `app_events_list_localizations` — read; GET /v1/appEvents/{id}/localizations
  [READ] app events list localizations. Apple GET /v1/appEvents/{id}/localizations. Fields: event_id, include, limit, screenshots_limit, video_clips_limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `app_events_update` — write; PATCH /v1/appEvents/{id}
  [WRITE] Mutating. app events update. Apple PATCH /v1/appEvents/{id}. Fields: event_id, reference_name, badge, deep_link, purchase_requirement, primary_locale, priority, purpose, territory_schedules.
- `app_events_update_localization` — write; PATCH /v1/appEventLocalizations/{id}
  [WRITE] Mutating. app events update localization. Apple PATCH /v1/appEventLocalizations/{id}. Fields: localization_id, name, short_description, long_description.

## app_info (11)

- `app_info_create_eula` — write; POST /v1/endUserLicenseAgreements
  [WRITE] Mutating. app info create eula. Apple POST /v1/endUserLicenseAgreements. Fields: app_id, agreement_text, territory_ids.
- `app_info_create_localization` — write; POST /v1/appInfoLocalizations
  [WRITE] Mutating. Create an app info localization (POST /v1/appInfoLocalizations) for a locale's app name, subtitle, and privacy URLs. Requires info_id and locale.
- `app_info_delete_localization` — destructive; DELETE /v1/appInfoLocalizations/{id}
  [DESTRUCTIVE] Mutating and irreversible. Delete an app info localization (DELETE /v1/appInfoLocalizations/{id}). Requires confirm=true.
- `app_info_get` — read; GET /v1/appInfos/{id}
  [READ] Get one app info (GET /v1/appInfos/{id}), including categories and related localizations when requested.
- `app_info_get_eula` — read; GET /v1/apps/{id}/endUserLicenseAgreement
  [READ] app info get eula. Apple GET /v1/apps/{id}/endUserLicenseAgreement. Fields: app_id. Pagination: next_url, or follow_pages from 1 to 10.
- `app_info_get_localization` — read; GET /v1/appInfoLocalizations/{id}
  [READ] Get one app info localization (GET /v1/appInfoLocalizations/{id}): name, subtitle, privacy policy URL, and locale.
- `app_info_list` — read; GET /v1/apps/{id}/appInfos
  [READ] List app infos for an app (GET /v1/apps/{id}/appInfos). App infos own the localizable name, subtitle, and privacy policy URL.
- `app_info_list_localizations` — read; GET /v1/appInfos/{id}/appInfoLocalizations
  [READ] List app info localizations (GET /v1/appInfos/{id}/appInfoLocalizations). Each localization has locale, name, subtitle, privacyPolicyUrl, privacyChoicesUrl, and privacyPolicyText. Filter with locale.
- `app_info_update` — write; PATCH /v1/appInfos/{id}
  [WRITE] Mutating. app info update. Apple PATCH /v1/appInfos/{id}. Fields: info_id, primary_category_id, secondary_category_id, primary_subcategory_one_id, primary_subcategory_two_id, secondary_subcategory_one_id, secondary_subcategory_two_id.
- `app_info_update_eula` — write; PATCH /v1/endUserLicenseAgreements/{id}
  [WRITE] Mutating. app info update eula. Apple PATCH /v1/endUserLicenseAgreements/{id}. Fields: eula_id, agreement_text, territory_ids.
- `app_info_update_localization` — write; PATCH /v1/appInfoLocalizations/{id}
  [WRITE] Mutating. Update an app info localization (PATCH /v1/appInfoLocalizations/{id}). Sets name, subtitle, privacyPolicyUrl, privacyChoicesUrl, and/or privacyPolicyText. Pass null to clear a value Apple allows to be cleared.

## apps (10)

- `apps_create_localization` — write; POST /v1/appStoreVersionLocalizations
  [WRITE] Mutating. Create an App Store version localization (POST /v1/appStoreVersionLocalizations) for description, keywords, promotional text, what's new, and marketing/support URLs. This is not the app name/subtitle resource; use app_info_create_localization for name, subtitle, and privacy URL. Requires version_id and locale (for example en-US).
- `apps_delete_localization` — destructive; DELETE /v1/appStoreVersionLocalizations/{id}
  [DESTRUCTIVE] Mutating and irreversible. Delete an App Store version localization (DELETE /v1/appStoreVersionLocalizations/{id}). Requires confirm=true.
- `apps_get_details` — read; GET /v1/apps/{id}
  [READ] Get one app by id (GET /v1/apps/{id}), including bundle id, name, sku, and primary locale.
- `apps_list` — read; GET /v1/apps
  [READ] List apps in App Store Connect (GET /v1/apps). Filter with bundle_id, name, app_ids, skus, platforms, or app_store_states. Pass next_url back unchanged to continue, or set follow_pages (1-10).
- `apps_list_search_keywords` — read; GET /v1/apps/{id}/searchKeywords
  [READ] apps list search keywords. Apple GET /v1/apps/{id}/searchKeywords. Fields: app_id, platforms, locales, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `apps_list_versions` — read; GET /v1/apps/{id}/appStoreVersions
  [READ] apps list versions. Apple GET /v1/apps/{id}/appStoreVersions. Fields: app_id, version_ids, version_strings, app_store_states, app_version_states, platforms, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `apps_search` — read; workflow
  [READ] Find apps by name and/or bundle id (GET /v1/apps with filter[name] and filter[bundleId]).
- `apps_list_localizations` — read; workflow
  [READ] List App Store version localizations from GET /v1/appStoreVersions/{id}/appStoreVersionLocalizations. Pass version_id, or app_id plus an optional platform and version_string so the version can be selected first. This is the correct localization route; it is not nested under /v1/apps.
- `apps_get_metadata` — read; workflow
  [READ] Read an App Store version and its localizations (description, keywords, promotional text, what's new, URLs). Uses GET /v1/appStoreVersions/{id} and GET /v1/appStoreVersions/{id}/appStoreVersionLocalizations. Set include_media true to also list screenshot and preview sets.
- `apps_update_metadata` — write; workflow
  [WRITE] Mutating. Update an App Store version localization with PATCH /v1/appStoreVersionLocalizations/{id}. Pass localization_id, or version_id plus locale to find it. Fields: description, keywords, promotional_text, whats_new, marketing_url, support_url. Name and subtitle belong to app_info_update_localization.

## auth (2)

- `asc_doctor` — read; workflow
  [READ] Validate App Store Connect credentials and call GET /v1/apps?limit=1. The private key and JWT are never returned. Use this before ASO work when the Mac that created the key is offline.
- `asc_auth_status` — local; workflow
  [LOCAL] Report whether a team key is configured and whether a cached ES256 token is still inside its refresh window. Does not call Apple and does not return the key or token.

## beta_app (10)

- `beta_app_create_localization` — write; POST /v1/betaAppLocalizations
  [WRITE] Mutating. Create a TestFlight beta app localization (POST /v1/betaAppLocalizations).
- `beta_app_delete_localization` — destructive; DELETE /v1/betaAppLocalizations/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. beta app delete localization. Apple DELETE /v1/betaAppLocalizations/{id}. Fields: localization_id.
- `beta_app_get_localization` — read; GET /v1/betaAppLocalizations/{id}
  [READ] beta app get localization. Apple GET /v1/betaAppLocalizations/{id}. Fields: localization_id. Pagination: next_url, or follow_pages from 1 to 10.
- `beta_app_get_review_details` — read; GET /v1/apps/{id}/betaAppReviewDetail
  [READ] beta app get review details. Apple GET /v1/apps/{id}/betaAppReviewDetail. Fields: app_id. Pagination: next_url, or follow_pages from 1 to 10.
- `beta_app_list_localizations` — read; GET /v1/apps/{id}/betaAppLocalizations
  [READ] List TestFlight beta app localizations (GET /v1/apps/{id}/betaAppLocalizations): description, feedback email, and marketing/privacy URLs.
- `beta_app_submit_for_review` — write; POST /v1/betaAppReviewSubmissions
  [WRITE] Mutating. Submit a build for TestFlight beta review (POST /v1/betaAppReviewSubmissions).
- `beta_app_update_localization` — write; PATCH /v1/betaAppLocalizations/{id}
  [WRITE] Mutating. Update a TestFlight beta app localization (PATCH /v1/betaAppLocalizations/{id}).
- `beta_app_update_review_details` — write; PATCH /v1/betaAppReviewDetails/{id}
  [WRITE] Mutating. beta app update review details. Apple PATCH /v1/betaAppReviewDetails/{id}. Fields: review_detail_id, contact_first_name, contact_last_name, contact_phone, contact_email, demo_account_name, demo_account_password, demo_account_required, notes.
- `beta_app_get_submission` — read; workflow
  [READ] Get a TestFlight beta app review submission (GET /v1/betaAppReviewSubmissions/{id}?include=build).
- `beta_app_list_submissions` — read; workflow
  [READ] List TestFlight beta app review submissions (GET /v1/betaAppReviewSubmissions). Optional build_id filters with filter[build].

## beta_feedback (8)

- `beta_feedback_delete_crash` — destructive; DELETE /v1/betaFeedbackCrashSubmissions/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. beta feedback delete crash. Apple DELETE /v1/betaFeedbackCrashSubmissions/{id}. Fields: submission_id.
- `beta_feedback_delete_screenshot` — destructive; DELETE /v1/betaFeedbackScreenshotSubmissions/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. beta feedback delete screenshot. Apple DELETE /v1/betaFeedbackScreenshotSubmissions/{id}. Fields: submission_id.
- `beta_feedback_get_crash` — read; GET /v1/betaFeedbackCrashSubmissions/{id}
  [READ] beta feedback get crash. Apple GET /v1/betaFeedbackCrashSubmissions/{id}. Fields: submission_id, include, include_related, include_pii. Pagination: next_url, or follow_pages from 1 to 10.
- `beta_feedback_get_crash_log` — read; GET /v1/betaFeedbackCrashSubmissions/{id}/crashLog
  [READ] beta feedback get crash log. Apple GET /v1/betaFeedbackCrashSubmissions/{id}/crashLog. Fields: submission_id, max_log_chars. Pagination: next_url, or follow_pages from 1 to 10.
- `beta_feedback_get_crash_log_by_id` — read; GET /v1/betaCrashLogs/{id}
  [READ] beta feedback get crash log by id. Apple GET /v1/betaCrashLogs/{id}. Fields: crash_log_id, max_log_chars. Pagination: next_url, or follow_pages from 1 to 10.
- `beta_feedback_get_screenshot` — read; GET /v1/betaFeedbackScreenshotSubmissions/{id}
  [READ] beta feedback get screenshot. Apple GET /v1/betaFeedbackScreenshotSubmissions/{id}. Fields: submission_id, include, include_related, include_pii. Pagination: next_url, or follow_pages from 1 to 10.
- `beta_feedback_list_crashes` — read; GET /v1/apps/{id}/betaFeedbackCrashSubmissions
  [READ] beta feedback list crashes. Apple GET /v1/apps/{id}/betaFeedbackCrashSubmissions. Fields: app_id, build_id, pre_release_version_id, tester_id, device_model, os_version, app_platform, device_platform, sort, include. Pagination: next_url, or follow_pages from 1 to 10.
- `beta_feedback_list_screenshots` — read; GET /v1/apps/{id}/betaFeedbackScreenshotSubmissions
  [READ] beta feedback list screenshots. Apple GET /v1/apps/{id}/betaFeedbackScreenshotSubmissions. Fields: app_id, build_id, pre_release_version_id, tester_id, device_model, os_version, app_platform, device_platform, sort, include. Pagination: next_url, or follow_pages from 1 to 10.

## beta_groups (10)

- `beta_groups_add_builds` — write; POST /v1/betaGroups/{id}/relationships/builds
  [WRITE] Mutating. beta groups add builds. Apple POST /v1/betaGroups/{id}/relationships/builds. Fields: group_id, build_ids.
- `beta_groups_add_testers` — write; POST /v1/betaGroups/{id}/relationships/betaTesters
  [WRITE] Mutating. Add testers to a beta group (POST /v1/betaGroups/{id}/relationships/betaTesters).
- `beta_groups_create` — write; POST /v1/betaGroups
  [WRITE] Mutating. Create a TestFlight beta group (POST /v1/betaGroups).
- `beta_groups_delete` — destructive; DELETE /v1/betaGroups/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. beta groups delete. Apple DELETE /v1/betaGroups/{id}. Fields: group_id.
- `beta_groups_list` — read; GET /v1/betaGroups
  [READ] List TestFlight beta groups (GET /v1/betaGroups).
- `beta_groups_list_recruitment_options` — read; GET /v1/betaRecruitmentCriterionOptions
  [READ] beta groups list recruitment options. Apple GET /v1/betaRecruitmentCriterionOptions. Fields: limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `beta_groups_list_testers` — read; GET /v1/betaGroups/{id}/betaTesters
  [READ] beta groups list testers. Apple GET /v1/betaGroups/{id}/betaTesters. Fields: group_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `beta_groups_remove_builds` — destructive; DELETE /v1/betaGroups/{id}/relationships/builds
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. beta groups remove builds. Apple DELETE /v1/betaGroups/{id}/relationships/builds. Fields: group_id, build_ids.
- `beta_groups_remove_testers` — destructive; DELETE /v1/betaGroups/{id}/relationships/betaTesters
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. beta groups remove testers. Apple DELETE /v1/betaGroups/{id}/relationships/betaTesters. Fields: group_id, tester_ids.
- `beta_groups_update` — write; PATCH /v1/betaGroups/{id}
  [WRITE] Mutating. beta groups update. Apple PATCH /v1/betaGroups/{id}. Fields: group_id, name, public_link_enabled, public_link_limit_enabled, public_link_limit, feedback_enabled, ios_builds_available_for_apple_silicon_mac, ios_builds_available_for_apple_vision.

## beta_license (3)

- `beta_license_get` — read; GET /v1/betaLicenseAgreements/{id}
  [READ] beta license get. Apple GET /v1/betaLicenseAgreements/{id}. Fields: beta_license_agreement_id. Pagination: next_url, or follow_pages from 1 to 10.
- `beta_license_list` — read; GET /v1/betaLicenseAgreements
  [READ] beta license list. Apple GET /v1/betaLicenseAgreements. Fields: app_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `beta_license_update` — write; PATCH /v1/betaLicenseAgreements/{id}
  [WRITE] Mutating. beta license update. Apple PATCH /v1/betaLicenseAgreements/{id}. Fields: beta_license_agreement_id, agreement_text.

## beta_testers (12)

- `beta_testers_add_to_builds` — write; POST /v1/betaTesters/{id}/relationships/builds
  [WRITE] Mutating. beta testers add to builds. Apple POST /v1/betaTesters/{id}/relationships/builds. Fields: beta_tester_id, build_ids.
- `beta_testers_add_to_groups` — write; POST /v1/betaTesters/{id}/relationships/betaGroups
  [WRITE] Mutating. beta testers add to groups. Apple POST /v1/betaTesters/{id}/relationships/betaGroups. Fields: beta_tester_id, group_ids.
- `beta_testers_create` — write; POST /v1/betaTesters
  [WRITE] Mutating. Create a TestFlight beta tester (POST /v1/betaTesters).
- `beta_testers_delete` — destructive; DELETE /v1/betaTesters/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. beta testers delete. Apple DELETE /v1/betaTesters/{id}. Fields: tester_id.
- `beta_testers_get` — read; GET /v1/betaTesters/{id}
  [READ] beta testers get. Apple GET /v1/betaTesters/{id}. Fields: tester_id, include. Pagination: next_url, or follow_pages from 1 to 10.
- `beta_testers_list` — read; GET /v1/betaTesters
  [READ] List TestFlight beta testers (GET /v1/betaTesters).
- `beta_testers_list_apps` — read; GET /v1/betaTesters/{id}/apps
  [READ] beta testers list apps. Apple GET /v1/betaTesters/{id}/apps. Fields: tester_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `beta_testers_remove_from_app` — destructive; DELETE /v1/betaTesters/{id}/relationships/apps
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. beta testers remove from app. Apple DELETE /v1/betaTesters/{id}/relationships/apps. Fields: beta_tester_id, app_id.
- `beta_testers_remove_from_builds` — destructive; DELETE /v1/betaTesters/{id}/relationships/builds
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. beta testers remove from builds. Apple DELETE /v1/betaTesters/{id}/relationships/builds. Fields: beta_tester_id, build_ids.
- `beta_testers_remove_from_groups` — destructive; DELETE /v1/betaTesters/{id}/relationships/betaGroups
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. beta testers remove from groups. Apple DELETE /v1/betaTesters/{id}/relationships/betaGroups. Fields: beta_tester_id, group_ids.
- `beta_testers_search` — read; GET /v1/betaTesters
  [READ] beta testers search. Apple GET /v1/betaTesters. Fields: email, app_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `beta_testers_send_invitation` — write; POST /v1/betaTesterInvitations
  [WRITE] Mutating. beta testers send invitation. Apple POST /v1/betaTesterInvitations. Fields: beta_tester_id, app_id.

## build_beta (11)

- `builds_add_individual_testers` — write; POST /v1/builds/{id}/relationships/individualTesters
  [WRITE] Mutating. builds add individual testers. Apple POST /v1/builds/{id}/relationships/individualTesters. Fields: build_id, beta_tester_ids.
- `builds_add_to_beta_groups` — write; POST /v1/builds/{id}/relationships/betaGroups
  [WRITE] Mutating. builds add to beta groups. Apple POST /v1/builds/{id}/relationships/betaGroups. Fields: build_id, group_ids.
- `builds_get_beta_detail` — read; GET /v1/builds/{id}/buildBetaDetail
  [READ] builds get beta detail. Apple GET /v1/builds/{id}/buildBetaDetail. Fields: build_id. Pagination: next_url, or follow_pages from 1 to 10.
- `builds_get_beta_groups` — read; GET /v1/betaGroups
  [READ] builds get beta groups. Apple GET /v1/betaGroups. Fields: build_id, limit, group_ids, name, is_internal, public_link_enabled, public_link_limit_enabled, public_link, sort, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `builds_get_beta_testers` — read; GET /v1/builds/{id}/individualTesters
  [READ] builds get beta testers. Apple GET /v1/builds/{id}/individualTesters. Fields: build_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `builds_list_beta_localizations` — read; GET /v1/builds/{id}/betaBuildLocalizations
  [READ] builds list beta localizations. Apple GET /v1/builds/{id}/betaBuildLocalizations. Fields: build_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `builds_list_individual_testers` — read; GET /v1/builds/{id}/individualTesters
  [READ] builds list individual testers. Apple GET /v1/builds/{id}/individualTesters. Fields: build_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `builds_remove_individual_testers` — destructive; DELETE /v1/builds/{id}/relationships/individualTesters
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. builds remove individual testers. Apple DELETE /v1/builds/{id}/relationships/individualTesters. Fields: build_id, beta_tester_ids.
- `builds_send_beta_notification` — write; POST /v1/buildBetaNotifications
  [WRITE] Mutating. builds send beta notification. Apple POST /v1/buildBetaNotifications. Fields: build_id.
- `builds_update_beta_detail` — write; PATCH /v1/buildBetaDetails/{id}
  [WRITE] Mutating. builds update beta detail. Apple PATCH /v1/buildBetaDetails/{id}. Fields: beta_detail_id, auto_notify, internal_build_state, external_build_state.
- `builds_set_beta_localization` — write; workflow
  [WRITE] Mutating. Create or update TestFlight What to Test for a build and locale (POST /v1/betaBuildLocalizations or PATCH /v1/betaBuildLocalizations/{id}).

## build_processing (4)

- `builds_check_readiness` — read; GET /v1/builds/{id}
  [READ] builds check readiness. Apple GET /v1/builds/{id}. Fields: build_id. Pagination: next_url, or follow_pages from 1 to 10.
- `builds_get_processing_state` — read; GET /v1/builds/{id}
  [READ] builds get processing state. Apple GET /v1/builds/{id}. Fields: build_id. Pagination: next_url, or follow_pages from 1 to 10.
- `builds_get_processing_status` — read; GET /v1/builds/{id}
  [READ] builds get processing status. Apple GET /v1/builds/{id}. Fields: build_id. Pagination: next_url, or follow_pages from 1 to 10.
- `builds_update_encryption` — write; PATCH /v1/builds/{id}
  [WRITE] Mutating. builds update encryption. Apple PATCH /v1/builds/{id}. Fields: build_id, uses_non_exempt_encryption.

## build_uploads (6)

- `build_uploads_delete` — destructive; DELETE /v1/buildUploads/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. build uploads delete. Apple DELETE /v1/buildUploads/{id}. Fields: build_upload_id, confirm_build_upload_id. Confirmation: confirm_build_upload_id must equal build_upload_id.
- `build_uploads_get` — read; GET /v1/buildUploads/{id}
  [READ] build uploads get. Apple GET /v1/buildUploads/{id}. Fields: build_upload_id, fields_build_uploads, fields_builds, fields_build_upload_files, include, include_sensitive_details. Pagination: next_url, or follow_pages from 1 to 10.
- `build_uploads_get_file` — read; GET /v1/buildUploadFiles/{id}
  [READ] build uploads get file. Apple GET /v1/buildUploadFiles/{id}. Fields: file_id, fields_build_upload_files, include_sensitive_details. Pagination: next_url, or follow_pages from 1 to 10.
- `build_uploads_list` — read; GET /v1/apps/{id}/buildUploads
  [READ] build uploads list. Apple GET /v1/apps/{id}/buildUploads. Fields: app_id, short_version_strings, build_versions, platforms, states, sort, fields_build_uploads, fields_builds, fields_build_upload_files, include. Pagination: next_url, or follow_pages from 1 to 10.
- `build_uploads_list_files` — read; GET /v1/buildUploads/{id}/buildUploadFiles
  [READ] build uploads list files. Apple GET /v1/buildUploads/{id}/buildUploadFiles. Fields: build_upload_id, fields_build_upload_files, include_sensitive_details, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `build_uploads_upload` — write; upload
  [WRITE] Mutating. build uploads upload. Reserves buildUploads (POST /v1/buildUploads), uploads the file parts to Apple's signed URLs, then commits with an MD5 sourceFileChecksum (PATCH /v1/buildUploadFiles/{id}). If commit fails, the reservation is deleted.

## builds (4)

- `builds_find_by_number` — read; GET /v1/builds
  [READ] builds find by number. Apple GET /v1/builds. Fields: app_id, build_number, pre_release_platforms, pre_release_versions, pre_release_version_ids, sort. Pagination: next_url, or follow_pages from 1 to 10.
- `builds_get` — read; GET /v1/builds/{id}
  [READ] Get one build (GET /v1/builds/{id}), including processing state and version.
- `builds_list` — read; GET /v1/builds
  [READ] List TestFlight and App Store builds (GET /v1/builds).
- `builds_list_for_version` — read; GET /v1/appStoreVersions/{id}/build
  [READ] builds list for version. Apple GET /v1/appStoreVersions/{id}/build. Fields: version_id. Pagination: next_url, or follow_pages from 1 to 10.

## custom_pages (17)

- `custom_pages_add_search_keywords` — write; POST /v1/appCustomProductPageLocalizations/{id}/relationships/searchKeywords
  [WRITE] Mutating. custom pages add search keywords. Apple POST /v1/appCustomProductPageLocalizations/{id}/relationships/searchKeywords. Fields: localization_id, keyword_ids.
- `custom_pages_create` — write; POST /v1/appCustomProductPages
  [WRITE] Mutating. custom pages create. Apple POST /v1/appCustomProductPages. Fields: app_id, name, locale, promotional_text, template_version_id, template_page_id.
- `custom_pages_create_localization` — write; POST /v1/appCustomProductPageLocalizations
  [WRITE] Mutating. custom pages create localization. Apple POST /v1/appCustomProductPageLocalizations. Fields: version_id, locale, promotional_text.
- `custom_pages_create_version` — write; POST /v1/appCustomProductPageVersions
  [WRITE] Mutating. custom pages create version. Apple POST /v1/appCustomProductPageVersions. Fields: page_id, deep_link.
- `custom_pages_delete` — destructive; DELETE /v1/appCustomProductPages/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. custom pages delete. Apple DELETE /v1/appCustomProductPages/{id}. Fields: page_id, confirm_page_id. Confirmation: confirm_page_id must equal page_id.
- `custom_pages_delete_localization` — destructive; DELETE /v1/appCustomProductPageLocalizations/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. custom pages delete localization. Apple DELETE /v1/appCustomProductPageLocalizations/{id}. Fields: localization_id, confirm_localization_id. Confirmation: confirm_localization_id must equal localization_id.
- `custom_pages_get` — read; GET /v1/appCustomProductPages/{id}
  [READ] Get one custom product page (GET /v1/appCustomProductPages/{id}).
- `custom_pages_get_localization` — read; GET /v1/appCustomProductPageLocalizations/{id}
  [READ] custom pages get localization. Apple GET /v1/appCustomProductPageLocalizations/{id}. Fields: localization_id. Pagination: next_url, or follow_pages from 1 to 10.
- `custom_pages_get_version` — read; GET /v1/appCustomProductPageVersions/{id}
  [READ] custom pages get version. Apple GET /v1/appCustomProductPageVersions/{id}. Fields: version_id. Pagination: next_url, or follow_pages from 1 to 10.
- `custom_pages_list` — read; GET /v1/apps/{id}/appCustomProductPages
  [READ] List custom product pages (GET /v1/apps/{id}/appCustomProductPages).
- `custom_pages_list_localizations` — read; GET /v1/appCustomProductPageVersions/{id}/appCustomProductPageLocalizations
  [READ] custom pages list localizations. Apple GET /v1/appCustomProductPageVersions/{id}/appCustomProductPageLocalizations. Fields: version_id, locale, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `custom_pages_list_search_keywords` — read; GET /v1/appCustomProductPageLocalizations/{id}/searchKeywords
  [READ] custom pages list search keywords. Apple GET /v1/appCustomProductPageLocalizations/{id}/searchKeywords. Fields: localization_id, platform, locale, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `custom_pages_list_versions` — read; GET /v1/appCustomProductPages/{id}/appCustomProductPageVersions
  [READ] custom pages list versions. Apple GET /v1/appCustomProductPages/{id}/appCustomProductPageVersions. Fields: page_id, state, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `custom_pages_remove_search_keywords` — destructive; DELETE /v1/appCustomProductPageLocalizations/{id}/relationships/searchKeywords
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. custom pages remove search keywords. Apple DELETE /v1/appCustomProductPageLocalizations/{id}/relationships/searchKeywords. Fields: localization_id, keyword_ids, confirm_localization_id. Confirmation: confirm_localization_id must equal localization_id.
- `custom_pages_update` — write; PATCH /v1/appCustomProductPages/{id}
  [WRITE] Mutating. custom pages update. Apple PATCH /v1/appCustomProductPages/{id}. Fields: page_id, name, visible.
- `custom_pages_update_localization` — write; PATCH /v1/appCustomProductPageLocalizations/{id}
  [WRITE] Mutating. custom pages update localization. Apple PATCH /v1/appCustomProductPageLocalizations/{id}. Fields: localization_id, promotional_text.
- `custom_pages_update_version` — write; PATCH /v1/appCustomProductPageVersions/{id}
  [WRITE] Mutating. custom pages update version. Apple PATCH /v1/appCustomProductPageVersions/{id}. Fields: version_id, deep_link.

## export_compliance (5)

- `export_compliance_create_declaration` — write; POST /v1/appEncryptionDeclarations
  [WRITE] Mutating. export compliance create declaration. Apple POST /v1/appEncryptionDeclarations. Fields: app_id, app_description, contains_proprietary_cryptography, contains_third_party_cryptography, available_on_french_store.
- `export_compliance_get_declaration` — read; GET /v1/appEncryptionDeclarations/{id}
  [READ] export compliance get declaration. Apple GET /v1/appEncryptionDeclarations/{id}. Fields: declaration_id. Pagination: next_url, or follow_pages from 1 to 10.
- `export_compliance_get_document` — read; GET /v1/appEncryptionDeclarationDocuments/{id}
  [READ] export compliance get document. Apple GET /v1/appEncryptionDeclarationDocuments/{id}. Fields: document_id. Pagination: next_url, or follow_pages from 1 to 10.
- `export_compliance_list_declarations` — read; GET /v1/apps/{id}/appEncryptionDeclarations
  [READ] export compliance list declarations. Apple GET /v1/apps/{id}/appEncryptionDeclarations. Fields: app_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `export_compliance_update_document` — write; PATCH /v1/appEncryptionDeclarationDocuments/{id}
  [WRITE] Mutating. export compliance update document. Apple PATCH /v1/appEncryptionDeclarationDocuments/{id}. Fields: document_id, source_file_checksum, uploaded.

## iap (57)

- `iap_create` — write; POST /v2/inAppPurchases
  [WRITE] Mutating. iap create. Apple POST /v2/inAppPurchases. Fields: app_id, name, product_id, iap_type, review_note, family_sharable.
- `iap_create_custom_code` — write; POST /v1/inAppPurchaseOfferCodeCustomCodes
  [WRITE] Mutating. iap create custom code. Apple POST /v1/inAppPurchaseOfferCodeCustomCodes. Fields: offer_code_id, custom_code, number_of_codes, expiration_date.
- `iap_create_localization` — write; POST /v1/inAppPurchaseLocalizations
  [WRITE] Mutating. iap create localization. Apple POST /v1/inAppPurchaseLocalizations. Fields: iap_id, locale, name, description.
- `iap_create_offer_code` — write; POST /v1/inAppPurchaseOfferCodes
  [WRITE] Mutating. iap create offer code. Apple POST /v1/inAppPurchaseOfferCodes. Fields: iap_id, name, customer_eligibilities, territory_ids, price_point_ids.
- `iap_create_version` — write; POST /v1/inAppPurchaseVersions
  [WRITE] Mutating. iap create version. Apple POST /v1/inAppPurchaseVersions. Fields: iap_id.
- `iap_create_version_localization` — write; POST /v2/inAppPurchaseLocalizations
  [WRITE] Mutating. iap create version localization. Apple POST /v2/inAppPurchaseLocalizations. Fields: version_id, locale, name, description.
- `iap_deactivate_custom_code` — write; PATCH /v1/inAppPurchaseOfferCodeCustomCodes/{id}
  [WRITE] Mutating. iap deactivate custom code. Apple PATCH /v1/inAppPurchaseOfferCodeCustomCodes/{id}. Fields: custom_code_id.
- `iap_deactivate_offer_code` — write; PATCH /v1/inAppPurchaseOfferCodes/{id}
  [WRITE] Mutating. iap deactivate offer code. Apple PATCH /v1/inAppPurchaseOfferCodes/{id}. Fields: offer_code_id.
- `iap_deactivate_one_time_code` — write; PATCH /v1/inAppPurchaseOfferCodeOneTimeUseCodes/{id}
  [WRITE] Mutating. iap deactivate one time code. Apple PATCH /v1/inAppPurchaseOfferCodeOneTimeUseCodes/{id}. Fields: one_time_code_id.
- `iap_delete` — destructive; DELETE /v2/inAppPurchases/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. iap delete. Apple DELETE /v2/inAppPurchases/{id}. Fields: iap_id.
- `iap_delete_image` — destructive; DELETE /v1/inAppPurchaseImages/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. iap delete image. Apple DELETE /v1/inAppPurchaseImages/{id}. Fields: image_id.
- `iap_delete_localization` — destructive; DELETE /v1/inAppPurchaseLocalizations/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. iap delete localization. Apple DELETE /v1/inAppPurchaseLocalizations/{id}. Fields: localization_id.
- `iap_delete_review_screenshot` — destructive; DELETE /v1/inAppPurchaseAppStoreReviewScreenshots/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. iap delete review screenshot. Apple DELETE /v1/inAppPurchaseAppStoreReviewScreenshots/{id}. Fields: screenshot_id.
- `iap_delete_version_image` — destructive; DELETE /v2/inAppPurchaseImages/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. iap delete version image. Apple DELETE /v2/inAppPurchaseImages/{id}. Fields: image_id, confirm_image_id. Confirmation: confirm_image_id must equal image_id.
- `iap_delete_version_localization` — destructive; DELETE /v2/inAppPurchaseLocalizations/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. iap delete version localization. Apple DELETE /v2/inAppPurchaseLocalizations/{id}. Fields: localization_id, confirm_localization_id. Confirmation: confirm_localization_id must equal localization_id.
- `iap_generate_one_time_codes` — write; POST /v1/inAppPurchaseOfferCodeOneTimeUseCodes
  [WRITE] Mutating. iap generate one time codes. Apple POST /v1/inAppPurchaseOfferCodeOneTimeUseCodes. Fields: offer_code_id, number_of_codes, expiration_date, environment.
- `iap_get` — read; GET /v2/inAppPurchases/{id}
  [READ] Get one in-app purchase (GET /v2/inAppPurchases/{id}).
- `iap_get_custom_code` — read; GET /v1/inAppPurchaseOfferCodeCustomCodes/{id}
  [READ] iap get custom code. Apple GET /v1/inAppPurchaseOfferCodeCustomCodes/{id}. Fields: custom_code_id. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_get_image` — read; GET /v1/inAppPurchaseImages/{id}
  [READ] iap get image. Apple GET /v1/inAppPurchaseImages/{id}. Fields: image_id. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_get_offer_code` — read; GET /v1/inAppPurchaseOfferCodes/{id}
  [READ] iap get offer code. Apple GET /v1/inAppPurchaseOfferCodes/{id}. Fields: offer_code_id. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_get_one_time_code` — read; GET /v1/inAppPurchaseOfferCodeOneTimeUseCodes/{id}
  [READ] iap get one time code. Apple GET /v1/inAppPurchaseOfferCodeOneTimeUseCodes/{id}. Fields: one_time_code_id. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_get_one_time_code_values` — read; GET /v1/inAppPurchaseOfferCodeOneTimeUseCodes/{id}/values
  [READ] iap get one time code values. Apple GET /v1/inAppPurchaseOfferCodeOneTimeUseCodes/{id}/values. Fields: one_time_code_id. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_get_price_schedule` — read; GET /v2/inAppPurchases/{id}/iapPriceSchedule
  [READ] iap get price schedule. Apple GET /v2/inAppPurchases/{id}/iapPriceSchedule. Fields: iap_id. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_get_promoted_purchase` — read; GET /v2/inAppPurchases/{id}/promotedPurchase
  [READ] iap get promoted purchase. Apple GET /v2/inAppPurchases/{id}/promotedPurchase. Fields: iap_id. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_get_review_screenshot` — read; GET /v2/inAppPurchases/{id}/appStoreReviewScreenshot
  [READ] iap get review screenshot. Apple GET /v2/inAppPurchases/{id}/appStoreReviewScreenshot. Fields: iap_id. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_get_subscription_group` — read; GET /v1/subscriptionGroups/{id}
  [READ] iap get subscription group. Apple GET /v1/subscriptionGroups/{id}. Fields: group_id. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_get_version` — read; GET /v1/inAppPurchaseVersions/{id}
  [READ] iap get version. Apple GET /v1/inAppPurchaseVersions/{id}. Fields: version_id. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_get_version_image` — read; GET /v1/inAppPurchaseVersions/{id}/image
  [READ] iap get version image. Apple GET /v1/inAppPurchaseVersions/{id}/image. Fields: version_id. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_get_version_image_resource` — read; GET /v2/inAppPurchaseImages/{id}
  [READ] iap get version image resource. Apple GET /v2/inAppPurchaseImages/{id}. Fields: image_id. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_get_version_localization` — read; GET /v2/inAppPurchaseLocalizations/{id}
  [READ] iap get version localization. Apple GET /v2/inAppPurchaseLocalizations/{id}. Fields: localization_id. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_inventory` — read; GET /v1/apps/{id}/inAppPurchasesV2
  [READ] iap inventory. Apple GET /v1/apps/{id}/inAppPurchasesV2. Fields: filter_type, filter_name, filter_product_id, filter_state, sort, app_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_list` — read; GET /v1/apps/{id}/inAppPurchasesV2
  [READ] List in-app purchases for an app (GET /v1/apps/{id}/inAppPurchasesV2).
- `iap_list_available_territories` — read; GET /v1/inAppPurchaseAvailabilities/{id}/availableTerritories
  [READ] iap list available territories. Apple GET /v1/inAppPurchaseAvailabilities/{id}/availableTerritories. Fields: availability_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_list_images` — read; GET /v2/inAppPurchases/{id}/images
  [READ] iap list images. Apple GET /v2/inAppPurchases/{id}/images. Fields: iap_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_list_localizations` — read; GET /v2/inAppPurchases/{id}/inAppPurchaseLocalizations
  [READ] iap list localizations. Apple GET /v2/inAppPurchases/{id}/inAppPurchaseLocalizations. Fields: limit, iap_id, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_list_offer_code_prices` — read; GET /v1/inAppPurchaseOfferCodes/{id}/prices
  [READ] iap list offer code prices. Apple GET /v1/inAppPurchaseOfferCodes/{id}/prices. Fields: offer_code_id, territory_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_list_offer_codes` — read; GET /v2/inAppPurchases/{id}/offerCodes
  [READ] iap list offer codes. Apple GET /v2/inAppPurchases/{id}/offerCodes. Fields: iap_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_list_one_time_codes` — read; GET /v1/inAppPurchaseOfferCodes/{id}/oneTimeUseCodes
  [READ] iap list one time codes. Apple GET /v1/inAppPurchaseOfferCodes/{id}/oneTimeUseCodes. Fields: offer_code_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_list_price_point_equalizations` — read; GET /v1/inAppPurchasePricePoints/{id}/equalizations
  [READ] iap list price point equalizations. Apple GET /v1/inAppPurchasePricePoints/{id}/equalizations. Fields: price_point_id, iap_id, territory_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_list_price_points` — read; GET /v2/inAppPurchases/{id}/pricePoints
  [READ] iap list price points. Apple GET /v2/inAppPurchases/{id}/pricePoints. Fields: iap_id, territory_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_list_subscriptions` — read; GET /v1/apps/{id}/subscriptionGroups
  [READ] iap list subscriptions. Apple GET /v1/apps/{id}/subscriptionGroups. Fields: filter_reference_name, filter_subscription_state, sort, app_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_list_version_images` — read; GET /v1/inAppPurchaseVersions/{id}/images
  [READ] iap list version images. Apple GET /v1/inAppPurchaseVersions/{id}/images. Fields: version_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_list_version_localizations` — read; GET /v1/inAppPurchaseVersions/{id}/localizations
  [READ] iap list version localizations. Apple GET /v1/inAppPurchaseVersions/{id}/localizations. Fields: version_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_list_versions` — read; GET /v2/inAppPurchases/{id}/versions
  [READ] iap list versions. Apple GET /v2/inAppPurchases/{id}/versions. Fields: iap_id, filter_state, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_prepare_offer_prices` — read; GET /v2/inAppPurchases/{id}/pricePoints
  [READ] iap prepare offer prices. Apple GET /v2/inAppPurchases/{id}/pricePoints. Fields: iap_id, territory_id, customer_price. Pagination: next_url, or follow_pages from 1 to 10.
- `iap_set_availability` — write; POST /v1/inAppPurchaseAvailabilities
  [WRITE] Mutating. iap set availability. Apple POST /v1/inAppPurchaseAvailabilities. Fields: iap_id, available_in_new_territories, territory_ids.
- `iap_set_price_schedule` — write; POST /v1/inAppPurchasePriceSchedules
  [WRITE] Mutating. iap set price schedule. Apple POST /v1/inAppPurchasePriceSchedules. Fields: iap_id, base_territory_id, manual_price_ids, manual_prices.
- `iap_submit_for_review` — write; POST /v1/inAppPurchaseSubmissions
  [WRITE] Mutating. iap submit for review. Apple POST /v1/inAppPurchaseSubmissions. Fields: iap_id.
- `iap_update` — write; PATCH /v2/inAppPurchases/{id}
  [WRITE] Mutating. iap update. Apple PATCH /v2/inAppPurchases/{id}. Fields: iap_id, name, review_note, family_sharable.
- `iap_update_custom_code` — write; PATCH /v1/inAppPurchaseOfferCodeCustomCodes/{id}
  [WRITE] Mutating. iap update custom code. Apple PATCH /v1/inAppPurchaseOfferCodeCustomCodes/{id}. Fields: custom_code_id, active.
- `iap_update_localization` — write; PATCH /v1/inAppPurchaseLocalizations/{id}
  [WRITE] Mutating. iap update localization. Apple PATCH /v1/inAppPurchaseLocalizations/{id}. Fields: localization_id, name, description.
- `iap_update_offer_code` — write; PATCH /v1/inAppPurchaseOfferCodes/{id}
  [WRITE] Mutating. iap update offer code. Apple PATCH /v1/inAppPurchaseOfferCodes/{id}. Fields: offer_code_id, active.
- `iap_update_one_time_code` — write; PATCH /v1/inAppPurchaseOfferCodeOneTimeUseCodes/{id}
  [WRITE] Mutating. iap update one time code. Apple PATCH /v1/inAppPurchaseOfferCodeOneTimeUseCodes/{id}. Fields: one_time_code_id, active.
- `iap_update_version_localization` — write; PATCH /v2/inAppPurchaseLocalizations/{id}
  [WRITE] Mutating. iap update version localization. Apple PATCH /v2/inAppPurchaseLocalizations/{id}. Fields: localization_id, name, description.
- `iap_upload_image` — write; upload
  [WRITE] Mutating. iap upload image. Reserves inAppPurchaseImages (POST /v1/inAppPurchaseImages), uploads the file parts to Apple's signed URLs, then commits with an MD5 sourceFileChecksum (PATCH /v1/inAppPurchaseImages/{id}). If commit fails, the reservation is deleted.
- `iap_upload_review_screenshot` — write; upload
  [WRITE] Mutating. iap upload review screenshot. Reserves inAppPurchaseAppStoreReviewScreenshots (POST /v1/inAppPurchaseAppStoreReviewScreenshots), uploads the file parts to Apple's signed URLs, then commits with an MD5 sourceFileChecksum (PATCH /v1/inAppPurchaseAppStoreReviewScreenshots/{id}). If commit fails, the reservation is deleted.
- `iap_upload_version_image` — write; upload
  [WRITE] Mutating. iap upload version image. Reserves inAppPurchaseImages (POST /v2/inAppPurchaseImages), uploads the file parts to Apple's signed URLs, then commits with an MD5 sourceFileChecksum (PATCH /v2/inAppPurchaseImages/{id}). If commit fails, the reservation is deleted.

## metrics (10)

- `metrics_app_beta_tester_usage` — read; GET /v1/apps/{id}/metrics/betaTesterUsages
  [READ] metrics app beta tester usage. Apple GET /v1/apps/{id}/metrics/betaTesterUsages. Fields: app_id, period, group_by, beta_tester_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `metrics_app_perf` — read; GET /v1/apps/{id}/perfPowerMetrics
  [READ] metrics app perf. Apple GET /v1/apps/{id}/perfPowerMetrics. Fields: app_id, metric_type, device_type. Pagination: next_url, or follow_pages from 1 to 10.
- `metrics_build_beta_usage` — read; GET /v1/builds/{id}/metrics/betaBuildUsages
  [READ] metrics build beta usage. Apple GET /v1/builds/{id}/metrics/betaBuildUsages. Fields: build_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `metrics_build_diagnostics` — read; GET /v1/builds/{id}/diagnosticSignatures
  [READ] metrics build diagnostics. Apple GET /v1/builds/{id}/diagnosticSignatures. Fields: build_id, diagnostic_type, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `metrics_build_perf` — read; GET /v1/builds/{id}/perfPowerMetrics
  [READ] metrics build perf. Apple GET /v1/builds/{id}/perfPowerMetrics. Fields: build_id, metric_type, device_type. Pagination: next_url, or follow_pages from 1 to 10.
- `metrics_get_diagnostic_logs` — read; GET /v1/diagnosticSignatures/{id}/logs
  [READ] metrics get diagnostic logs. Apple GET /v1/diagnosticSignatures/{id}/logs. Fields: signature_id, limit. Pagination: next_url, or follow_pages from 1 to 10.
- `metrics_group_beta_tester_usage` — read; GET /v1/betaGroups/{id}/metrics/betaTesterUsages
  [READ] metrics group beta tester usage. Apple GET /v1/betaGroups/{id}/metrics/betaTesterUsages. Fields: group_id, period, group_by, beta_tester_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `metrics_group_public_link_usage` — read; GET /v1/betaGroups/{id}/metrics/publicLinkUsages
  [READ] metrics group public link usage. Apple GET /v1/betaGroups/{id}/metrics/publicLinkUsages. Fields: group_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `metrics_performance_overview` — read; GET /v1/apps/{id}/performanceOverviews
  [READ] metrics performance overview. Apple GET /v1/apps/{id}/performanceOverviews. Fields: app_id, device_type. Pagination: next_url, or follow_pages from 1 to 10.
- `metrics_tester_usage` — read; GET /v1/betaTesters/{id}/metrics/betaTesterUsages
  [READ] metrics tester usage. Apple GET /v1/betaTesters/{id}/metrics/betaTesterUsages. Fields: tester_id, app_id, period, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.

## ppo (15)

- `ppo_create_experiment` — write; POST /v2/appStoreVersionExperiments
  [WRITE] Mutating. ppo create experiment. Apple POST /v2/appStoreVersionExperiments. Fields: app_id, name, traffic_proportion, platform.
- `ppo_create_treatment` — write; POST /v1/appStoreVersionExperimentTreatments
  [WRITE] Mutating. ppo create treatment. Apple POST /v1/appStoreVersionExperimentTreatments. Fields: experiment_id, name, app_icon_name.
- `ppo_create_treatment_localization` — write; POST /v1/appStoreVersionExperimentTreatmentLocalizations
  [WRITE] Mutating. ppo create treatment localization. Apple POST /v1/appStoreVersionExperimentTreatmentLocalizations. Fields: treatment_id, locale.
- `ppo_delete_experiment` — destructive; DELETE /v2/appStoreVersionExperiments/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. ppo delete experiment. Apple DELETE /v2/appStoreVersionExperiments/{id}. Fields: experiment_id, confirm_experiment_id. Confirmation: confirm_experiment_id must equal experiment_id.
- `ppo_delete_treatment` — destructive; DELETE /v1/appStoreVersionExperimentTreatments/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. ppo delete treatment. Apple DELETE /v1/appStoreVersionExperimentTreatments/{id}. Fields: treatment_id, confirm_treatment_id. Confirmation: confirm_treatment_id must equal treatment_id.
- `ppo_delete_treatment_localization` — destructive; DELETE /v1/appStoreVersionExperimentTreatmentLocalizations/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. ppo delete treatment localization. Apple DELETE /v1/appStoreVersionExperimentTreatmentLocalizations/{id}. Fields: localization_id, confirm_localization_id. Confirmation: confirm_localization_id must equal localization_id.
- `ppo_get_experiment` — read; GET /v2/appStoreVersionExperiments/{id}
  [READ] Get one product page optimization experiment (GET /v2/appStoreVersionExperiments/{id}).
- `ppo_get_treatment` — read; GET /v1/appStoreVersionExperimentTreatments/{id}
  [READ] ppo get treatment. Apple GET /v1/appStoreVersionExperimentTreatments/{id}. Fields: treatment_id. Pagination: next_url, or follow_pages from 1 to 10.
- `ppo_get_treatment_localization` — read; GET /v1/appStoreVersionExperimentTreatmentLocalizations/{id}
  [READ] ppo get treatment localization. Apple GET /v1/appStoreVersionExperimentTreatmentLocalizations/{id}. Fields: localization_id. Pagination: next_url, or follow_pages from 1 to 10.
- `ppo_list_experiments` — read; GET /v1/apps/{id}/appStoreVersionExperimentsV2
  [READ] List product page optimization experiments (GET /v1/apps/{id}/appStoreVersionExperimentsV2).
- `ppo_list_treatment_localizations` — read; GET /v1/appStoreVersionExperimentTreatments/{id}/appStoreVersionExperimentTreatmentLocalizations
  [READ] ppo list treatment localizations. Apple GET /v1/appStoreVersionExperimentTreatments/{id}/appStoreVersionExperimentTreatmentLocalizations. Fields: treatment_id, limit, locale, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `ppo_list_treatments` — read; GET /v2/appStoreVersionExperiments/{id}/appStoreVersionExperimentTreatments
  [READ] ppo list treatments. Apple GET /v2/appStoreVersionExperiments/{id}/appStoreVersionExperimentTreatments. Fields: experiment_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `ppo_list_version_experiments` — read; GET /v1/appStoreVersions/{id}/appStoreVersionExperimentsV2
  [READ] ppo list version experiments. Apple GET /v1/appStoreVersions/{id}/appStoreVersionExperimentsV2. Fields: version_id, limit, states, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `ppo_update_experiment` — write; PATCH /v2/appStoreVersionExperiments/{id}
  [WRITE] Mutating. ppo update experiment. Apple PATCH /v2/appStoreVersionExperiments/{id}. Fields: experiment_id, name, traffic_proportion, state, confirm_experiment_id. Confirmation: confirm_experiment_id must equal experiment_id.
- `ppo_update_treatment` — write; PATCH /v1/appStoreVersionExperimentTreatments/{id}
  [WRITE] Mutating. ppo update treatment. Apple PATCH /v1/appStoreVersionExperimentTreatments/{id}. Fields: treatment_id, name, app_icon_name.

## pre_release (3)

- `pre_release_get` — read; GET /v1/preReleaseVersions/{id}
  [READ] pre release get. Apple GET /v1/preReleaseVersions/{id}. Fields: pre_release_version_id. Pagination: next_url, or follow_pages from 1 to 10.
- `pre_release_list` — read; GET /v1/preReleaseVersions
  [READ] pre release list. Apple GET /v1/preReleaseVersions. Fields: app_id, platform, version, build_audience_types, build_expired, build_processing_states, build_versions, build_ids, sort, limit. Pagination: next_url, or follow_pages from 1 to 10.
- `pre_release_list_builds` — read; GET /v1/preReleaseVersions/{id}/builds
  [READ] pre release list builds. Apple GET /v1/preReleaseVersions/{id}/builds. Fields: pre_release_version_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.

## pricing (6)

- `pricing_get_availability` — read; GET /v1/apps/{id}/appAvailabilityV2
  [READ] Read app availability (GET /v1/apps/{id}/appAvailabilityV2).
- `pricing_get_availability_v2` — read; GET /v2/appAvailabilities/{id}
  [READ] pricing get availability v2. Apple GET /v2/appAvailabilities/{id}. Fields: availability_id, include_territory_availabilities, territory_availabilities_limit. Pagination: next_url, or follow_pages from 1 to 10.
- `pricing_get_price_schedule` — read; GET /v1/apps/{id}/appPriceSchedule
  [READ] Read the app price schedule (GET /v1/apps/{id}/appPriceSchedule).
- `pricing_list_price_points` — read; GET /v1/apps/{id}/appPricePoints
  [READ] List app price points (GET /v1/apps/{id}/appPricePoints).
- `pricing_list_territories` — read; GET /v1/territories
  [READ] List App Store territories (GET /v1/territories).
- `pricing_list_territory_availabilities` — read; GET /v2/appAvailabilities/{id}/territoryAvailabilities
  [READ] pricing list territory availabilities. Apple GET /v2/appAvailabilities/{id}/territoryAvailabilities. Fields: availability_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.

## promoted (5)

- `promoted_create` — write; POST /v1/promotedPurchases
  [WRITE] Mutating. promoted create. Apple POST /v1/promotedPurchases. Fields: app_id, visible, enabled, iap_id, subscription_id.
- `promoted_delete` — destructive; DELETE /v1/promotedPurchases/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. promoted delete. Apple DELETE /v1/promotedPurchases/{id}. Fields: promoted_purchase_id, confirm_promoted_purchase_id. Confirmation: confirm_promoted_purchase_id must equal promoted_purchase_id.
- `promoted_get` — read; GET /v1/promotedPurchases/{id}
  [READ] promoted get. Apple GET /v1/promotedPurchases/{id}. Fields: promoted_purchase_id. Pagination: next_url, or follow_pages from 1 to 10.
- `promoted_list` — read; GET /v1/apps/{id}/promotedPurchases
  [READ] promoted list. Apple GET /v1/apps/{id}/promotedPurchases. Fields: app_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `promoted_update` — write; PATCH /v1/promotedPurchases/{id}
  [WRITE] Mutating. promoted update. Apple PATCH /v1/promotedPurchases/{id}. Fields: promoted_purchase_id, visible, enabled.

## provisioning (17)

- `provisioning_create_bundle_id` — write; POST /v1/bundleIds
  [WRITE] Mutating. provisioning create bundle id. Apple POST /v1/bundleIds. Fields: name, identifier, platform, seed_id.
- `provisioning_create_profile` — write; POST /v1/profiles
  [WRITE] Mutating. provisioning create profile. Apple POST /v1/profiles. Fields: name, profile_type, bundle_id_resource_id, certificate_ids, device_ids.
- `provisioning_delete_bundle_id` — destructive; DELETE /v1/bundleIds/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. provisioning delete bundle id. Apple DELETE /v1/bundleIds/{id}. Fields: bundle_id_resource_id.
- `provisioning_delete_profile` — destructive; DELETE /v1/profiles/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. provisioning delete profile. Apple DELETE /v1/profiles/{id}. Fields: profile_id.
- `provisioning_disable_capability` — destructive; DELETE /v1/bundleIdCapabilities/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. provisioning disable capability. Apple DELETE /v1/bundleIdCapabilities/{id}. Fields: capability_id.
- `provisioning_enable_capability` — write; POST /v1/bundleIdCapabilities
  [WRITE] Mutating. provisioning enable capability. Apple POST /v1/bundleIdCapabilities. Fields: bundle_id_resource_id, capability_type, settings.
- `provisioning_get_bundle_id` — read; GET /v1/bundleIds/{id}
  [READ] provisioning get bundle id. Apple GET /v1/bundleIds/{id}. Fields: bundle_id_resource_id. Pagination: next_url, or follow_pages from 1 to 10.
- `provisioning_get_certificate` — read; GET /v1/certificates/{id}
  [READ] provisioning get certificate. Apple GET /v1/certificates/{id}. Fields: certificate_id. Pagination: next_url, or follow_pages from 1 to 10.
- `provisioning_get_profile` — read; GET /v1/profiles/{id}
  [READ] provisioning get profile. Apple GET /v1/profiles/{id}. Fields: profile_id. Pagination: next_url, or follow_pages from 1 to 10.
- `provisioning_list_bundle_ids` — read; GET /v1/bundleIds
  [READ] provisioning list bundle ids. Apple GET /v1/bundleIds. Fields: limit, filter_platform, filter_identifier, filter_name, filter_seed_id, filter_id, sort, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `provisioning_list_capabilities` — read; GET /v1/bundleIds/{id}/bundleIdCapabilities
  [READ] provisioning list capabilities. Apple GET /v1/bundleIds/{id}/bundleIdCapabilities. Fields: bundle_id_resource_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `provisioning_list_certificates` — read; GET /v1/certificates
  [READ] provisioning list certificates. Apple GET /v1/certificates. Fields: limit, filter_type, filter_display_name, filter_serial_number, filter_id, sort, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `provisioning_list_devices` — read; GET /v1/devices
  [READ] provisioning list devices. Apple GET /v1/devices. Fields: limit, filter_platform, filter_status, filter_name, filter_udid, filter_id, sort, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `provisioning_list_profiles` — read; GET /v1/profiles
  [READ] provisioning list profiles. Apple GET /v1/profiles. Fields: limit, filter_profile_type, filter_profile_state, filter_name, filter_id, sort, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `provisioning_register_device` — write; POST /v1/devices
  [WRITE] Mutating. provisioning register device. Apple POST /v1/devices. Fields: name, udid, platform.
- `provisioning_revoke_certificate` — destructive; DELETE /v1/certificates/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. provisioning revoke certificate. Apple DELETE /v1/certificates/{id}. Fields: certificate_id.
- `provisioning_update_device` — write; PATCH /v1/devices/{id}
  [WRITE] Mutating. provisioning update device. Apple PATCH /v1/devices/{id}. Fields: device_id, name, status.

## review_attachments (4)

- `review_attachments_delete` — destructive; DELETE /v1/appStoreReviewAttachments/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. review attachments delete. Apple DELETE /v1/appStoreReviewAttachments/{id}. Fields: attachment_id, confirm_attachment_id. Confirmation: confirm_attachment_id must equal attachment_id.
- `review_attachments_get` — read; GET /v1/appStoreReviewAttachments/{id}
  [READ] review attachments get. Apple GET /v1/appStoreReviewAttachments/{id}. Fields: attachment_id. Pagination: next_url, or follow_pages from 1 to 10.
- `review_attachments_list` — read; GET /v1/appStoreReviewDetails/{id}/appStoreReviewAttachments
  [READ] review attachments list. Apple GET /v1/appStoreReviewDetails/{id}/appStoreReviewAttachments. Fields: review_detail_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `review_attachments_upload` — write; upload
  [WRITE] Mutating. review attachments upload. Reserves appStoreReviewAttachments (POST /v1/appStoreReviewAttachments), uploads the file parts to Apple's signed URLs, then commits with an MD5 sourceFileChecksum (PATCH /v1/appStoreReviewAttachments/{id}). If commit fails, the reservation is deleted.

## review_submissions (9)

- `review_submissions_add_item` — write; POST /v1/reviewSubmissionItems
  [WRITE] Mutating. Attach an App Store version or other reviewable item to a submission (POST /v1/reviewSubmissionItems).
- `review_submissions_cancel` — destructive; PATCH /v1/reviewSubmissions/{id}
  [DESTRUCTIVE] Mutating. Cancel a review submission. Requires confirm=true.
- `review_submissions_create` — write; POST /v1/reviewSubmissions
  [WRITE] Mutating. Create an empty review submission (POST /v1/reviewSubmissions) for an app and platform. Add a version with review_submissions_add_item, then submit with review_submissions_submit.
- `review_submissions_get` — read; GET /v1/reviewSubmissions/{id}
  [READ] review submissions get. Apple GET /v1/reviewSubmissions/{id}. Fields: submission_id, include, item_limit. Pagination: next_url, or follow_pages from 1 to 10.
- `review_submissions_list` — read; GET /v1/reviewSubmissions
  [READ] List App Store review submissions (GET /v1/reviewSubmissions).
- `review_submissions_list_items` — read; GET /v1/reviewSubmissions/{id}/items
  [READ] review submissions list items. Apple GET /v1/reviewSubmissions/{id}/items. Fields: submission_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `review_submissions_remove_item` — destructive; DELETE /v1/reviewSubmissionItems/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. review submissions remove item. Apple DELETE /v1/reviewSubmissionItems/{id}. Fields: submission_id, item_id, confirm_item_id. Confirmation: confirm_item_id must equal item_id.
- `review_submissions_submit` — destructive; PATCH /v1/reviewSubmissions/{id}
  [DESTRUCTIVE] Mutating. Submit a review submission to App Review (PATCH /v1/reviewSubmissions/{id} with submitted=true). Requires confirm=true. This sends the version to Apple and should not be retried if the outcome is unknown.
- `review_submissions_update_item` — write; PATCH /v1/reviewSubmissionItems/{id}
  [WRITE] Mutating. review submissions update item. Apple PATCH /v1/reviewSubmissionItems/{id}. Fields: submission_id, item_id, resolved, removed.

## reviews (8)

- `reviews_create_response` — write; POST /v1/customerReviewResponses
  [WRITE] Mutating. Publish a public response to a customer review (POST /v1/customerReviewResponses). Requires review_id and response_body.
- `reviews_delete_response` — destructive; DELETE /v1/customerReviewResponses/{id}
  [DESTRUCTIVE] Mutating. Delete a customer review response (DELETE /v1/customerReviewResponses/{id}). Requires confirm=true.
- `reviews_get` — read; GET /v1/customerReviews/{id}
  [READ] Get one customer review (GET /v1/customerReviews/{id}).
- `reviews_list` — read; GET /v1/apps/{id}/customerReviews
  [READ] List customer reviews for an app (GET /v1/apps/{id}/customerReviews). Filter by rating, territory, and sort.
- `reviews_list_for_version` — read; GET /v1/appStoreVersions/{id}/customerReviews
  [READ] reviews list for version. Apple GET /v1/appStoreVersions/{id}/customerReviews. Fields: version_id, limit, rating, ratings, territory, territories, sort, next_url, include_response, has_published_response. Pagination: next_url, or follow_pages from 1 to 10.
- `reviews_stats` — read; GET /v1/apps/{id}/customerReviews
  [READ] reviews stats. Apple GET /v1/apps/{id}/customerReviews. Fields: app_id, period, territory, has_published_response. Pagination: next_url, or follow_pages from 1 to 10.
- `reviews_summarizations` — read; GET /v1/apps/{id}/customerReviewSummarizations
  [READ] reviews summarizations. Apple GET /v1/apps/{id}/customerReviewSummarizations. Fields: app_id, platform, limit, territory_id, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `reviews_get_response` — read; workflow
  [READ] Get the published response for a customer review (GET /v1/customerReviews/{id}/response). Returns response null when Apple has no response yet.

## sandbox (3)

- `sandbox_clear_purchase_history` — write; POST /v2/sandboxTestersClearPurchaseHistoryRequest
  [WRITE] Mutating. sandbox clear purchase history. Apple POST /v2/sandboxTestersClearPurchaseHistoryRequest. Fields: sandbox_tester_ids.
- `sandbox_list` — read; GET /v2/sandboxTesters
  [READ] sandbox list. Apple GET /v2/sandboxTesters. Fields: limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `sandbox_update` — write; PATCH /v2/sandboxTesters/{id}
  [WRITE] Mutating. sandbox update. Apple PATCH /v2/sandboxTesters/{id}. Fields: sandbox_tester_id, territory, interrupt_purchases, subscription_renewal_rate.

## screenshots (19)

- `screenshots_delete` — destructive; DELETE /v1/appScreenshots/{id}
  [DESTRUCTIVE] Mutating. Delete one screenshot (DELETE /v1/appScreenshots/{id}). Requires confirm=true and confirm_screenshot_id equal to screenshot_id.
- `screenshots_delete_preview` — destructive; DELETE /v1/appPreviews/{id}
  [DESTRUCTIVE] Mutating. Delete one app preview (DELETE /v1/appPreviews/{id}). Requires confirm=true and confirm_preview_id equal to preview_id.
- `screenshots_get` — read; GET /v1/appScreenshots/{id}
  [READ] Get one screenshot reservation (GET /v1/appScreenshots/{id}).
- `screenshots_get_preview` — read; GET /v1/appPreviews/{id}
  [READ] screenshots get preview. Apple GET /v1/appPreviews/{id}. Fields: preview_id. Pagination: next_url, or follow_pages from 1 to 10.
- `screenshots_get_preview_set` — read; GET /v1/appPreviewSets/{id}
  [READ] screenshots get preview set. Apple GET /v1/appPreviewSets/{id}. Fields: set_id. Pagination: next_url, or follow_pages from 1 to 10.
- `screenshots_get_set` — read; GET /v1/appScreenshotSets/{id}
  [READ] Get one screenshot set (GET /v1/appScreenshotSets/{id}).
- `screenshots_list` — read; GET /v1/appScreenshotSets/{id}/appScreenshots
  [READ] List screenshots in a set (GET /v1/appScreenshotSets/{id}/appScreenshots).
- `screenshots_list_previews` — read; GET /v1/appPreviewSets/{id}/appPreviews
  [READ] List app previews in a set (GET /v1/appPreviewSets/{id}/appPreviews).
- `screenshots_upload` — write; upload
  [WRITE] Mutating. screenshots upload. Reserves appScreenshots (POST /v1/appScreenshots), uploads the file parts to Apple's signed URLs, then commits with an MD5 sourceFileChecksum (PATCH /v1/appScreenshots/{id}). If commit fails, the reservation is deleted.
- `screenshots_upload_batch` — write; upload_batch
  [WRITE] Mutating. screenshots upload batch. Reserves appScreenshots (POST /v1/appScreenshots), uploads the file parts to Apple's signed URLs, then commits with an MD5 sourceFileChecksum (PATCH /v1/appScreenshots/{id}). If commit fails, the reservation is deleted.
- `screenshots_upload_preview` — write; upload
  [WRITE] Mutating. screenshots upload preview. Reserves appPreviews (POST /v1/appPreviews), uploads the file parts to Apple's signed URLs, then commits with an MD5 sourceFileChecksum (PATCH /v1/appPreviews/{id}). If commit fails, the reservation is deleted.
- `screenshots_create_set` — write; workflow
  [WRITE] Mutating. Create a screenshot set (POST /v1/appScreenshotSets). Provide exactly one parent localization id and display_type, for example APP_IPHONE_67.
- `screenshots_create_preview_set` — write; workflow
  [WRITE] Mutating. Create an app preview set (POST /v1/appPreviewSets). Provide exactly one parent localization id and preview_type.
- `screenshots_list_sets` — read; workflow
  [READ] List screenshot sets for one localization (GET /v1/appStoreVersionLocalizations/{id}/appScreenshotSets, or the custom product page / treatment equivalent).
- `screenshots_list_preview_sets` — read; workflow
  [READ] List app preview sets for one localization (GET /v1/appStoreVersionLocalizations/{id}/appPreviewSets, or the custom product page / treatment equivalent).
- `screenshots_delete_set` — destructive; workflow
  [DESTRUCTIVE] Mutating and irreversible. Delete a screenshot set and its screenshots (DELETE /v1/appScreenshotSets/{id}). Requires confirm=true and confirm_set_id equal to set_id.
- `screenshots_delete_preview_set` — destructive; workflow
  [DESTRUCTIVE] Mutating and irreversible. Delete an app preview set (DELETE /v1/appPreviewSets/{id}). Requires confirm=true and confirm_set_id equal to set_id.
- `screenshots_reorder` — write; workflow
  [WRITE] Mutating. Reorder screenshots in a set (PATCH /v1/appScreenshotSets/{id}/relationships/appScreenshots). screenshot_ids is the full new order.
- `screenshots_reorder_previews` — write; workflow
  [WRITE] Mutating. Reorder app previews in a set (PATCH /v1/appPreviewSets/{id}/relationships/appPreviews).

## subscriptions (120)

- `subscriptions_add_retention_message_offers` — destructive; POST /v1/subscriptions/{id}/relationships/retentionMessageOffers
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. subscriptions add retention message offers. Apple POST /v1/subscriptions/{id}/relationships/retentionMessageOffers. Fields: subscription_id, offer_ids.
- `subscriptions_create` — write; POST /v1/subscriptions
  [WRITE] Mutating. subscriptions create. Apple POST /v1/subscriptions. Fields: group_id, name, product_id, subscription_period, family_sharable, group_level, review_note.
- `subscriptions_create_custom_code` — write; POST /v1/subscriptionOfferCodeCustomCodes
  [WRITE] Mutating. subscriptions create custom code. Apple POST /v1/subscriptionOfferCodeCustomCodes. Fields: offer_code_id, custom_code, number_of_codes, expiration_date.
- `subscriptions_create_group` — write; POST /v1/subscriptionGroups
  [WRITE] Mutating. subscriptions create group. Apple POST /v1/subscriptionGroups. Fields: app_id, reference_name.
- `subscriptions_create_group_localization` — write; POST /v1/subscriptionGroupLocalizations
  [WRITE] Mutating. subscriptions create group localization. Apple POST /v1/subscriptionGroupLocalizations. Fields: subscription_group_id, name, locale, custom_app_name.
- `subscriptions_create_group_version` — write; POST /v1/subscriptionGroupVersions
  [WRITE] Mutating. subscriptions create group version. Apple POST /v1/subscriptionGroupVersions. Fields: group_id.
- `subscriptions_create_group_version_localization` — write; POST /v2/subscriptionGroupLocalizations
  [WRITE] Mutating. subscriptions create group version localization. Apple POST /v2/subscriptionGroupLocalizations. Fields: version_id, locale, name, custom_app_name.
- `subscriptions_create_intro_offer` — write; POST /v1/subscriptionIntroductoryOffers
  [WRITE] Mutating. subscriptions create intro offer. Apple POST /v1/subscriptionIntroductoryOffers. Fields: subscription_id, duration, offer_mode, number_of_periods, start_date, end_date, target_subscription_plan_type, territory_id, price_point_id.
- `subscriptions_create_localization` — write; POST /v1/subscriptionLocalizations
  [WRITE] Mutating. subscriptions create localization. Apple POST /v1/subscriptionLocalizations. Fields: subscription_id, locale, name, description.
- `subscriptions_create_offer_code` — write; POST /v1/subscriptionOfferCodes
  [WRITE] Mutating. subscriptions create offer code. Apple POST /v1/subscriptionOfferCodes. Fields: subscription_id, name, customer_eligibilities, offer_eligibility, offer_mode, duration, number_of_periods, territory_ids, price_point_ids, auto_renew_enabled.
- `subscriptions_create_plan_availability` — write; POST /v1/subscriptionPlanAvailabilities
  [WRITE] Mutating. subscriptions create plan availability. Apple POST /v1/subscriptionPlanAvailabilities. Fields: subscription_id, plan_type, territory_ids, available_in_new_territories.
- `subscriptions_create_price` — write; POST /v1/subscriptionPrices
  [WRITE] Mutating. subscriptions create price. Apple POST /v1/subscriptionPrices. Fields: subscription_id, territory_id, price_point_id, start_date, plan_type, preserve_current_price.
- `subscriptions_create_promotional_offer` — write; POST /v1/subscriptionPromotionalOffers
  [WRITE] Mutating. subscriptions create promotional offer. Apple POST /v1/subscriptionPromotionalOffers. Fields: subscription_id, name, offer_code, duration, offer_mode, number_of_periods, territory_ids, price_point_ids, target_subscription_plan_type.
- `subscriptions_create_retention_message` — write; POST /v1/retentionMessages
  [WRITE] Mutating. subscriptions create retention message. Apple POST /v1/retentionMessages. Fields: app_id, reference_name.
- `subscriptions_create_retention_message_localization` — write; POST /v1/retentionMessageLocalizations
  [WRITE] Mutating. subscriptions create retention message localization. Apple POST /v1/retentionMessageLocalizations. Fields: version_id, locale, header, body, allow_price_mentions.
- `subscriptions_create_retention_message_version` — write; POST /v1/retentionMessageVersions
  [WRITE] Mutating. subscriptions create retention message version. Apple POST /v1/retentionMessageVersions. Fields: retention_message_id.
- `subscriptions_create_retention_offer` — write; POST /v1/retentionOffers
  [WRITE] Mutating. subscriptions create retention offer. Apple POST /v1/retentionOffers. Fields: subscription_id, reference_name, offer_id, duration, offer_mode, period_count, eligibility_duration_months, wait_between_offers_months, target_subscription_plan_type, territory_ids.
- `subscriptions_create_version` — write; POST /v1/subscriptionVersions
  [WRITE] Mutating. subscriptions create version. Apple POST /v1/subscriptionVersions. Fields: subscription_id.
- `subscriptions_create_version_localization` — write; POST /v2/subscriptionLocalizations
  [WRITE] Mutating. subscriptions create version localization. Apple POST /v2/subscriptionLocalizations. Fields: version_id, locale, name, description.
- `subscriptions_create_winback_offer` — write; POST /v1/winBackOffers
  [WRITE] Mutating. subscriptions create winback offer. Apple POST /v1/winBackOffers. Fields: subscription_id, reference_name, offer_id, duration, offer_mode, period_count, priority, promotion_intent, eligibility_duration_months, eligibility_time_since_last_months_min.
- `subscriptions_deactivate_custom_code` — write; PATCH /v1/subscriptionOfferCodeCustomCodes/{id}
  [WRITE] Mutating. subscriptions deactivate custom code. Apple PATCH /v1/subscriptionOfferCodeCustomCodes/{id}. Fields: custom_code_id.
- `subscriptions_deactivate_offer_code` — write; PATCH /v1/subscriptionOfferCodes/{id}
  [WRITE] Mutating. subscriptions deactivate offer code. Apple PATCH /v1/subscriptionOfferCodes/{id}. Fields: offer_code_id.
- `subscriptions_delete` — destructive; DELETE /v1/subscriptions/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. subscriptions delete. Apple DELETE /v1/subscriptions/{id}. Fields: subscription_id.
- `subscriptions_delete_group` — destructive; DELETE /v1/subscriptionGroups/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. subscriptions delete group. Apple DELETE /v1/subscriptionGroups/{id}. Fields: group_id.
- `subscriptions_delete_group_localization` — destructive; DELETE /v1/subscriptionGroupLocalizations/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. subscriptions delete group localization. Apple DELETE /v1/subscriptionGroupLocalizations/{id}. Fields: group_localization_id.
- `subscriptions_delete_group_version_localization` — destructive; DELETE /v2/subscriptionGroupLocalizations/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. subscriptions delete group version localization. Apple DELETE /v2/subscriptionGroupLocalizations/{id}. Fields: localization_id, confirm_localization_id. Confirmation: confirm_localization_id must equal localization_id.
- `subscriptions_delete_image` — destructive; DELETE /v1/subscriptionImages/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. subscriptions delete image. Apple DELETE /v1/subscriptionImages/{id}. Fields: image_id.
- `subscriptions_delete_intro_offer` — destructive; DELETE /v1/subscriptionIntroductoryOffers/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. subscriptions delete intro offer. Apple DELETE /v1/subscriptionIntroductoryOffers/{id}. Fields: intro_offer_id.
- `subscriptions_delete_localization` — destructive; DELETE /v1/subscriptionLocalizations/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. subscriptions delete localization. Apple DELETE /v1/subscriptionLocalizations/{id}. Fields: localization_id.
- `subscriptions_delete_price` — destructive; DELETE /v1/subscriptionPrices/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. subscriptions delete price. Apple DELETE /v1/subscriptionPrices/{id}. Fields: subscription_price_id.
- `subscriptions_delete_promotional_offer` — destructive; DELETE /v1/subscriptionPromotionalOffers/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. subscriptions delete promotional offer. Apple DELETE /v1/subscriptionPromotionalOffers/{id}. Fields: promotional_offer_id.
- `subscriptions_delete_retention_message` — destructive; DELETE /v1/retentionMessages/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. subscriptions delete retention message. Apple DELETE /v1/retentionMessages/{id}. Fields: retention_message_id.
- `subscriptions_delete_retention_message_localization` — destructive; DELETE /v1/retentionMessageLocalizations/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. subscriptions delete retention message localization. Apple DELETE /v1/retentionMessageLocalizations/{id}. Fields: localization_id.
- `subscriptions_delete_retention_offer` — destructive; DELETE /v1/retentionOffers/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. subscriptions delete retention offer. Apple DELETE /v1/retentionOffers/{id}. Fields: offer_id.
- `subscriptions_delete_review_screenshot` — destructive; DELETE /v1/subscriptionAppStoreReviewScreenshots/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. subscriptions delete review screenshot. Apple DELETE /v1/subscriptionAppStoreReviewScreenshots/{id}. Fields: screenshot_id.
- `subscriptions_delete_version_image` — destructive; DELETE /v2/subscriptionImages/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. subscriptions delete version image. Apple DELETE /v2/subscriptionImages/{id}. Fields: image_id, confirm_image_id. Confirmation: confirm_image_id must equal image_id.
- `subscriptions_delete_version_localization` — destructive; DELETE /v2/subscriptionLocalizations/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. subscriptions delete version localization. Apple DELETE /v2/subscriptionLocalizations/{id}. Fields: localization_id, confirm_localization_id. Confirmation: confirm_localization_id must equal localization_id.
- `subscriptions_delete_winback_offer` — destructive; DELETE /v1/winBackOffers/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. subscriptions delete winback offer. Apple DELETE /v1/winBackOffers/{id}. Fields: winback_offer_id.
- `subscriptions_generate_one_time_codes` — write; POST /v1/subscriptionOfferCodeOneTimeUseCodes
  [WRITE] Mutating. subscriptions generate one time codes. Apple POST /v1/subscriptionOfferCodeOneTimeUseCodes. Fields: offer_code_id, number_of_codes, expiration_date, environment.
- `subscriptions_get` — read; GET /v1/subscriptions/{id}
  [READ] subscriptions get. Apple GET /v1/subscriptions/{id}. Fields: subscription_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_availability` — read; GET /v1/subscriptions/{id}/subscriptionAvailability
  [READ] subscriptions get availability. Apple GET /v1/subscriptions/{id}/subscriptionAvailability. Fields: subscription_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_custom_code` — read; GET /v1/subscriptionOfferCodeCustomCodes/{id}
  [READ] subscriptions get custom code. Apple GET /v1/subscriptionOfferCodeCustomCodes/{id}. Fields: custom_code_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_group` — read; GET /v1/subscriptionGroups/{id}
  [READ] subscriptions get group. Apple GET /v1/subscriptionGroups/{id}. Fields: group_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_group_localization` — read; GET /v1/subscriptionGroupLocalizations/{id}
  [READ] subscriptions get group localization. Apple GET /v1/subscriptionGroupLocalizations/{id}. Fields: group_localization_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_group_version` — read; GET /v1/subscriptionGroupVersions/{id}
  [READ] subscriptions get group version. Apple GET /v1/subscriptionGroupVersions/{id}. Fields: version_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_group_version_localization` — read; GET /v2/subscriptionGroupLocalizations/{id}
  [READ] subscriptions get group version localization. Apple GET /v2/subscriptionGroupLocalizations/{id}. Fields: localization_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_image` — read; GET /v1/subscriptionImages/{id}
  [READ] subscriptions get image. Apple GET /v1/subscriptionImages/{id}. Fields: image_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_localization` — read; GET /v1/subscriptionLocalizations/{id}
  [READ] subscriptions get localization. Apple GET /v1/subscriptionLocalizations/{id}. Fields: localization_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_offer_code` — read; GET /v1/subscriptionOfferCodes/{id}
  [READ] subscriptions get offer code. Apple GET /v1/subscriptionOfferCodes/{id}. Fields: offer_code_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_one_time_code` — read; GET /v1/subscriptionOfferCodeOneTimeUseCodes/{id}
  [READ] subscriptions get one time code. Apple GET /v1/subscriptionOfferCodeOneTimeUseCodes/{id}. Fields: one_time_code_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_one_time_code_values` — read; GET /v1/subscriptionOfferCodeOneTimeUseCodes/{id}/values
  [READ] subscriptions get one time code values. Apple GET /v1/subscriptionOfferCodeOneTimeUseCodes/{id}/values. Fields: one_time_code_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_plan_availability` — read; GET /v1/subscriptionPlanAvailabilities/{id}
  [READ] subscriptions get plan availability. Apple GET /v1/subscriptionPlanAvailabilities/{id}. Fields: plan_availability_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_price_point` — read; GET /v1/subscriptionPricePoints/{id}
  [READ] subscriptions get price point. Apple GET /v1/subscriptionPricePoints/{id}. Fields: price_point_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_promoted_purchase` — read; GET /v1/subscriptions/{id}/promotedPurchase
  [READ] subscriptions get promoted purchase. Apple GET /v1/subscriptions/{id}/promotedPurchase. Fields: subscription_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_promotional_offer` — read; GET /v1/subscriptionPromotionalOffers/{id}
  [READ] subscriptions get promotional offer. Apple GET /v1/subscriptionPromotionalOffers/{id}. Fields: promotional_offer_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_retention_message` — read; GET /v1/retentionMessages/{id}
  [READ] subscriptions get retention message. Apple GET /v1/retentionMessages/{id}. Fields: retention_message_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_retention_message_for_subscription` — read; GET /v1/subscriptions/{id}/retentionMessage
  [READ] subscriptions get retention message for subscription. Apple GET /v1/subscriptions/{id}/retentionMessage. Fields: subscription_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_retention_message_localization` — read; GET /v1/retentionMessageLocalizations/{id}
  [READ] subscriptions get retention message localization. Apple GET /v1/retentionMessageLocalizations/{id}. Fields: localization_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_retention_message_version` — read; GET /v1/retentionMessageVersions/{id}
  [READ] subscriptions get retention message version. Apple GET /v1/retentionMessageVersions/{id}. Fields: version_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_retention_offer` — read; GET /v1/retentionOffers/{id}
  [READ] subscriptions get retention offer. Apple GET /v1/retentionOffers/{id}. Fields: offer_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_review_screenshot` — read; GET /v1/subscriptionAppStoreReviewScreenshots/{id}
  [READ] subscriptions get review screenshot. Apple GET /v1/subscriptionAppStoreReviewScreenshots/{id}. Fields: screenshot_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_review_screenshot_for_subscription` — read; GET /v1/subscriptions/{id}/appStoreReviewScreenshot
  [READ] subscriptions get review screenshot for subscription. Apple GET /v1/subscriptions/{id}/appStoreReviewScreenshot. Fields: subscription_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_version` — read; GET /v1/subscriptionVersions/{id}
  [READ] subscriptions get version. Apple GET /v1/subscriptionVersions/{id}. Fields: version_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_version_image` — read; GET /v2/subscriptionImages/{id}
  [READ] subscriptions get version image. Apple GET /v2/subscriptionImages/{id}. Fields: image_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_version_localization` — read; GET /v2/subscriptionLocalizations/{id}
  [READ] subscriptions get version localization. Apple GET /v2/subscriptionLocalizations/{id}. Fields: localization_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_get_winback_offer` — read; GET /v1/winBackOffers/{id}
  [READ] subscriptions get winback offer. Apple GET /v1/winBackOffers/{id}. Fields: winback_offer_id. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list` — read; GET /v1/subscriptionGroups/{id}/subscriptions
  [READ] subscriptions list. Apple GET /v1/subscriptionGroups/{id}/subscriptions. Fields: filter_name, filter_product_id, filter_state, sort, group_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_available_territories` — read; GET /v1/subscriptionAvailabilities/{id}/availableTerritories
  [READ] subscriptions list available territories. Apple GET /v1/subscriptionAvailabilities/{id}/availableTerritories. Fields: availability_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_group_localizations` — read; GET /v1/subscriptionGroups/{id}/subscriptionGroupLocalizations
  [READ] subscriptions list group localizations. Apple GET /v1/subscriptionGroups/{id}/subscriptionGroupLocalizations. Fields: subscription_group_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_group_version_localizations` — read; GET /v1/subscriptionGroupVersions/{id}/localizations
  [READ] subscriptions list group version localizations. Apple GET /v1/subscriptionGroupVersions/{id}/localizations. Fields: version_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_group_versions` — read; GET /v1/subscriptionGroups/{id}/versions
  [READ] subscriptions list group versions. Apple GET /v1/subscriptionGroups/{id}/versions. Fields: group_id, filter_state, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_groups` — read; GET /v1/apps/{id}/subscriptionGroups
  [READ] subscriptions list groups. Apple GET /v1/apps/{id}/subscriptionGroups. Fields: filter_reference_name, filter_subscription_state, sort, app_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_images` — read; GET /v1/subscriptions/{id}/images
  [READ] subscriptions list images. Apple GET /v1/subscriptions/{id}/images. Fields: subscription_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_intro_offers` — read; GET /v1/subscriptions/{id}/introductoryOffers
  [READ] subscriptions list intro offers. Apple GET /v1/subscriptions/{id}/introductoryOffers. Fields: subscription_id, territory_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_localizations` — read; GET /v1/subscriptions/{id}/subscriptionLocalizations
  [READ] subscriptions list localizations. Apple GET /v1/subscriptions/{id}/subscriptionLocalizations. Fields: limit, subscription_id, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_offer_code_prices` — read; GET /v1/subscriptionOfferCodes/{id}/prices
  [READ] subscriptions list offer code prices. Apple GET /v1/subscriptionOfferCodes/{id}/prices. Fields: offer_code_id, territory_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_offer_codes` — read; GET /v1/subscriptions/{id}/offerCodes
  [READ] subscriptions list offer codes. Apple GET /v1/subscriptions/{id}/offerCodes. Fields: subscription_id, territory_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_one_time_codes` — read; GET /v1/subscriptionOfferCodes/{id}/oneTimeUseCodes
  [READ] subscriptions list one time codes. Apple GET /v1/subscriptionOfferCodes/{id}/oneTimeUseCodes. Fields: offer_code_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_plan_availabilities` — read; GET /v1/subscriptions/{id}/planAvailabilities
  [READ] subscriptions list plan availabilities. Apple GET /v1/subscriptions/{id}/planAvailabilities. Fields: subscription_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_plan_availability_territories` — read; GET /v1/subscriptionPlanAvailabilities/{id}/availableTerritories
  [READ] subscriptions list plan availability territories. Apple GET /v1/subscriptionPlanAvailabilities/{id}/availableTerritories. Fields: plan_availability_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_price_point_adjusted_equalizations` — read; GET /v1/subscriptionPricePoints/{id}/adjustedEqualizations
  [READ] subscriptions list price point adjusted equalizations. Apple GET /v1/subscriptionPricePoints/{id}/adjustedEqualizations. Fields: price_point_id, territory_ids, subscription_ids, upfront_price_point_ids, plan_types, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_price_point_equalizations` — read; GET /v1/subscriptionPricePoints/{id}/equalizations
  [READ] subscriptions list price point equalizations. Apple GET /v1/subscriptionPricePoints/{id}/equalizations. Fields: price_point_id, subscription_id, territory_id, upfront_price_point_ids, plan_types, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_price_points` — read; GET /v1/subscriptions/{id}/pricePoints
  [READ] subscriptions list price points. Apple GET /v1/subscriptions/{id}/pricePoints. Fields: subscription_id, territory_id, upfront_price_point_ids, plan_types, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_prices` — read; GET /v1/subscriptions/{id}/prices
  [READ] subscriptions list prices. Apple GET /v1/subscriptions/{id}/prices. Fields: subscription_id, territory_id, price_point_id, plan_types, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_promotional_offer_prices` — read; GET /v1/subscriptionPromotionalOffers/{id}/prices
  [READ] subscriptions list promotional offer prices. Apple GET /v1/subscriptionPromotionalOffers/{id}/prices. Fields: promotional_offer_id, territory_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_promotional_offers` — read; GET /v1/subscriptions/{id}/promotionalOffers
  [READ] subscriptions list promotional offers. Apple GET /v1/subscriptions/{id}/promotionalOffers. Fields: subscription_id, territory_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_retention_message_localizations` — read; GET /v1/retentionMessageVersions/{id}/localizations
  [READ] subscriptions list retention message localizations. Apple GET /v1/retentionMessageVersions/{id}/localizations. Fields: version_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_retention_message_subscriptions` — read; GET /v1/retentionMessages/{id}/subscriptions
  [READ] subscriptions list retention message subscriptions. Apple GET /v1/retentionMessages/{id}/subscriptions. Fields: retention_message_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_retention_message_versions` — read; GET /v1/retentionMessages/{id}/versions
  [READ] subscriptions list retention message versions. Apple GET /v1/retentionMessages/{id}/versions. Fields: retention_message_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_retention_messages` — read; GET /v1/apps/{id}/retentionMessages
  [READ] subscriptions list retention messages. Apple GET /v1/apps/{id}/retentionMessages. Fields: app_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_retention_offer_prices` — read; GET /v1/retentionOffers/{id}/prices
  [READ] subscriptions list retention offer prices. Apple GET /v1/retentionOffers/{id}/prices. Fields: offer_id, territory, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_version_images` — read; GET /v1/subscriptionVersions/{id}/images
  [READ] subscriptions list version images. Apple GET /v1/subscriptionVersions/{id}/images. Fields: version_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_version_localizations` — read; GET /v1/subscriptionVersions/{id}/localizations
  [READ] subscriptions list version localizations. Apple GET /v1/subscriptionVersions/{id}/localizations. Fields: version_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_versions` — read; GET /v1/subscriptions/{id}/versions
  [READ] subscriptions list versions. Apple GET /v1/subscriptions/{id}/versions. Fields: subscription_id, filter_state, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_winback_offer_prices` — read; GET /v1/winBackOffers/{id}/prices
  [READ] subscriptions list winback offer prices. Apple GET /v1/winBackOffers/{id}/prices. Fields: winback_offer_id, territory_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_list_winback_offers` — read; GET /v1/subscriptions/{id}/winBackOffers
  [READ] subscriptions list winback offers. Apple GET /v1/subscriptions/{id}/winBackOffers. Fields: subscription_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_prepare_offer_prices` — read; GET /v1/subscriptions/{id}/pricePoints
  [READ] subscriptions prepare offer prices. Apple GET /v1/subscriptions/{id}/pricePoints. Fields: subscription_id, territory_id, mode, customer_price. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_pricing_summary` — read; GET /v1/subscriptions/{id}/prices
  [READ] subscriptions pricing summary. Apple GET /v1/subscriptions/{id}/prices. Fields: subscription_id, territory_id, plan_type, limit, max_pages, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `subscriptions_remove_retention_message_offers` — destructive; DELETE /v1/subscriptions/{id}/relationships/retentionMessageOffers
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. subscriptions remove retention message offers. Apple DELETE /v1/subscriptions/{id}/relationships/retentionMessageOffers. Fields: subscription_id, offer_ids.
- `subscriptions_set_availability` — write; POST /v1/subscriptionAvailabilities
  [WRITE] Mutating. subscriptions set availability. Apple POST /v1/subscriptionAvailabilities. Fields: subscription_id, available_in_new_territories, territory_ids.
- `subscriptions_set_retention_message` — destructive; PATCH /v1/subscriptions/{id}/relationships/retentionMessage
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. subscriptions set retention message. Apple PATCH /v1/subscriptions/{id}/relationships/retentionMessage. Fields: subscription_id, retention_message_id, clear.
- `subscriptions_submit` — write; POST /v1/subscriptionSubmissions
  [WRITE] Mutating. subscriptions submit. Apple POST /v1/subscriptionSubmissions. Fields: subscription_id.
- `subscriptions_submit_group` — write; POST /v1/subscriptionGroupSubmissions
  [WRITE] Mutating. subscriptions submit group. Apple POST /v1/subscriptionGroupSubmissions. Fields: group_id.
- `subscriptions_update` — write; PATCH /v1/subscriptions/{id}
  [WRITE] Mutating. subscriptions update. Apple PATCH /v1/subscriptions/{id}. Fields: subscription_id, name, family_sharable, group_level, review_note, subscription_period, market_settings, multi_seat_status.
- `subscriptions_update_custom_code` — write; PATCH /v1/subscriptionOfferCodeCustomCodes/{id}
  [WRITE] Mutating. subscriptions update custom code. Apple PATCH /v1/subscriptionOfferCodeCustomCodes/{id}. Fields: custom_code_id, active.
- `subscriptions_update_group` — write; PATCH /v1/subscriptionGroups/{id}
  [WRITE] Mutating. subscriptions update group. Apple PATCH /v1/subscriptionGroups/{id}. Fields: group_id, reference_name.
- `subscriptions_update_group_localization` — write; PATCH /v1/subscriptionGroupLocalizations/{id}
  [WRITE] Mutating. subscriptions update group localization. Apple PATCH /v1/subscriptionGroupLocalizations/{id}. Fields: group_localization_id, name, custom_app_name.
- `subscriptions_update_group_version_localization` — write; PATCH /v2/subscriptionGroupLocalizations/{id}
  [WRITE] Mutating. subscriptions update group version localization. Apple PATCH /v2/subscriptionGroupLocalizations/{id}. Fields: localization_id, name, custom_app_name.
- `subscriptions_update_intro_offer` — write; PATCH /v1/subscriptionIntroductoryOffers/{id}
  [WRITE] Mutating. subscriptions update intro offer. Apple PATCH /v1/subscriptionIntroductoryOffers/{id}. Fields: intro_offer_id, end_date.
- `subscriptions_update_localization` — write; PATCH /v1/subscriptionLocalizations/{id}
  [WRITE] Mutating. subscriptions update localization. Apple PATCH /v1/subscriptionLocalizations/{id}. Fields: localization_id, name, description.
- `subscriptions_update_offer_code` — write; PATCH /v1/subscriptionOfferCodes/{id}
  [WRITE] Mutating. subscriptions update offer code. Apple PATCH /v1/subscriptionOfferCodes/{id}. Fields: offer_code_id, active.
- `subscriptions_update_plan_availability` — write; PATCH /v1/subscriptionPlanAvailabilities/{id}
  [WRITE] Mutating. subscriptions update plan availability. Apple PATCH /v1/subscriptionPlanAvailabilities/{id}. Fields: plan_availability_id, available_in_new_territories, territory_ids.
- `subscriptions_update_promotional_offer` — write; PATCH /v1/subscriptionPromotionalOffers/{id}
  [WRITE] Mutating. subscriptions update promotional offer. Apple PATCH /v1/subscriptionPromotionalOffers/{id}. Fields: promotional_offer_id, territory_ids, price_point_ids.
- `subscriptions_update_retention_message_localization` — write; PATCH /v1/retentionMessageLocalizations/{id}
  [WRITE] Mutating. subscriptions update retention message localization. Apple PATCH /v1/retentionMessageLocalizations/{id}. Fields: localization_id, header, body, allow_price_mentions.
- `subscriptions_update_retention_offer` — write; PATCH /v1/retentionOffers/{id}
  [WRITE] Mutating. subscriptions update retention offer. Apple PATCH /v1/retentionOffers/{id}. Fields: offer_id, eligibility_duration_months, wait_between_offers_months.
- `subscriptions_update_version_localization` — write; PATCH /v2/subscriptionLocalizations/{id}
  [WRITE] Mutating. subscriptions update version localization. Apple PATCH /v2/subscriptionLocalizations/{id}. Fields: localization_id, name, description.
- `subscriptions_update_winback_offer` — write; PATCH /v1/winBackOffers/{id}
  [WRITE] Mutating. subscriptions update winback offer. Apple PATCH /v1/winBackOffers/{id}. Fields: winback_offer_id, eligibility_duration_months, eligibility_time_since_last_months_min, eligibility_time_since_last_months_max, eligibility_wait_between_months, start_date, end_date, priority, promotion_intent.
- `subscriptions_upload_image` — write; upload
  [WRITE] Mutating. subscriptions upload image. Reserves subscriptionImages (POST /v1/subscriptionImages), uploads the file parts to Apple's signed URLs, then commits with an MD5 sourceFileChecksum (PATCH /v1/subscriptionImages/{id}). If commit fails, the reservation is deleted.
- `subscriptions_upload_review_screenshot` — write; upload
  [WRITE] Mutating. subscriptions upload review screenshot. Reserves subscriptionAppStoreReviewScreenshots (POST /v1/subscriptionAppStoreReviewScreenshots), uploads the file parts to Apple's signed URLs, then commits with an MD5 sourceFileChecksum (PATCH /v1/subscriptionAppStoreReviewScreenshots/{id}). If commit fails, the reservation is deleted.
- `subscriptions_upload_version_image` — write; upload
  [WRITE] Mutating. subscriptions upload version image. Reserves subscriptionImages (POST /v2/subscriptionImages), uploads the file parts to Apple's signed URLs, then commits with an MD5 sourceFileChecksum (PATCH /v2/subscriptionImages/{id}). If commit fails, the reservation is deleted.

## users (10)

- `users_add_visible_apps` — write; POST /v1/users/{id}/relationships/visibleApps
  [WRITE] Mutating. users add visible apps. Apple POST /v1/users/{id}/relationships/visibleApps. Fields: user_id, app_ids.
- `users_cancel_invitation` — destructive; DELETE /v1/userInvitations/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. users cancel invitation. Apple DELETE /v1/userInvitations/{id}. Fields: invitation_id.
- `users_get` — read; GET /v1/users/{id}
  [READ] users get. Apple GET /v1/users/{id}. Fields: user_id, include, limit_visible_apps. Pagination: next_url, or follow_pages from 1 to 10.
- `users_invite` — write; POST /v1/userInvitations
  [WRITE] Mutating. users invite. Apple POST /v1/userInvitations. Fields: email, first_name, last_name, roles, all_apps_visible, provisioning_allowed, visible_app_ids.
- `users_list` — read; GET /v1/users
  [READ] users list. Apple GET /v1/users. Fields: limit, filter_username, filter_roles, filter_visible_apps, sort, include, limit_visible_apps, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `users_list_invitations` — read; GET /v1/userInvitations
  [READ] users list invitations. Apple GET /v1/userInvitations. Fields: limit, filter_email, filter_roles, filter_visible_apps, sort, include, limit_visible_apps, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `users_list_visible_apps` — read; GET /v1/users/{id}/visibleApps
  [READ] users list visible apps. Apple GET /v1/users/{id}/visibleApps. Fields: user_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `users_remove` — destructive; DELETE /v1/users/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. users remove. Apple DELETE /v1/users/{id}. Fields: user_id.
- `users_remove_visible_apps` — destructive; DELETE /v1/users/{id}/relationships/visibleApps
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. users remove visible apps. Apple DELETE /v1/users/{id}/relationships/visibleApps. Fields: user_id, app_ids.
- `users_update` — write; PATCH /v1/users/{id}
  [WRITE] Mutating. users update. Apple PATCH /v1/users/{id}. Fields: user_id, roles, all_apps_visible, provisioning_allowed, visible_app_ids.

## versions (19)

- `app_store_version_localizations_get` — read; GET /v1/appStoreVersionLocalizations/{id}
  [READ] Get one App Store version localization (GET /v1/appStoreVersionLocalizations/{id}): description, keywords, promotional text, what's new, and URLs.
- `app_store_version_localizations_list` — read; GET /v1/appStoreVersions/{id}/appStoreVersionLocalizations
  [READ] List App Store version localizations using the correct endpoint GET /v1/appStoreVersions/{id}/appStoreVersionLocalizations. Returns description, keywords, promotionalText, whatsNew, marketingUrl, and supportUrl. Do not call a localizations route nested under /v1/apps; that path is not the Apple API.
- `app_versions_attach_build` — write; PATCH /v1/appStoreVersions/{id}/relationships/build
  [WRITE] Mutating. app versions attach build. Apple PATCH /v1/appStoreVersions/{id}/relationships/build. Fields: version_id, build_id.
- `app_versions_cancel_review` — write; PATCH /v1/reviewSubmissions/{id}
  [WRITE] Mutating. app versions cancel review. Apple PATCH /v1/reviewSubmissions/{id}. Fields: review_submission_id.
- `app_versions_create` — write; POST /v1/appStoreVersions
  [WRITE] Mutating. Create an App Store version (POST /v1/appStoreVersions). Requires app_id, platform (IOS, MAC_OS, TV_OS, VISION_OS), and version_string.
- `app_versions_create_phased_release` — write; POST /v1/appStoreVersionPhasedReleases
  [WRITE] Mutating. Create a phased release for a version (POST /v1/appStoreVersionPhasedReleases). Requires confirm_version_id equal to version_id.
- `app_versions_delete` — destructive; DELETE /v1/appStoreVersions/{id}
  [DESTRUCTIVE] Mutating and irreversible. Delete an App Store version that Apple still allows to be deleted (DELETE /v1/appStoreVersions/{id}). Requires confirm=true and confirm_version_id equal to version_id.
- `app_versions_delete_phased_release` — destructive; DELETE /v1/appStoreVersionPhasedReleases/{id}
  [DESTRUCTIVE] Mutating. Delete a phased release (DELETE /v1/appStoreVersionPhasedReleases/{id}). Requires confirm=true and confirm_phased_release_id equal to phased_release_id.
- `app_versions_get` — read; GET /v1/appStoreVersions/{id}
  [READ] Get one App Store version (GET /v1/appStoreVersions/{id}).
- `app_versions_get_age_rating_declaration` — read; GET /v1/appInfos/{id}/ageRatingDeclaration
  [READ] app versions get age rating declaration. Apple GET /v1/appInfos/{id}/ageRatingDeclaration. Fields: app_info_id. Pagination: next_url, or follow_pages from 1 to 10.
- `app_versions_get_phased_release` — read; GET /v1/appStoreVersions/{id}/appStoreVersionPhasedRelease
  [READ] Get the phased release for a version (GET /v1/appStoreVersions/{id}/appStoreVersionPhasedRelease).
- `app_versions_list` — read; GET /v1/apps/{id}/appStoreVersions
  [READ] List App Store versions for an app (GET /v1/apps/{id}/appStoreVersions). Includes version string, platform, and appVersionState.
- `app_versions_list_territory_age_ratings` — read; GET /v1/appInfos/{id}/territoryAgeRatings
  [READ] app versions list territory age ratings. Apple GET /v1/appInfos/{id}/territoryAgeRatings. Fields: app_info_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `app_versions_update` — write; PATCH /v1/appStoreVersions/{id}
  [WRITE] Mutating. Update an App Store version (PATCH /v1/appStoreVersions/{id}): release type, copyright, version string, downloadable, and usesIdfa.
- `app_versions_update_phased_release` — write; PATCH /v1/appStoreVersionPhasedReleases/{id}
  [WRITE] Mutating. Update a phased release (PATCH /v1/appStoreVersionPhasedReleases/{id}). Requires confirm_phased_release_id equal to phased_release_id.
- `app_versions_submit_for_review` — destructive; workflow
  [DESTRUCTIVE] Mutating. Submit an App Store version for review: create a review submission, attach the version, then PATCH submitted=true. Requires confirm=true. If a later step fails after the submission exists, the result is committed_unverified and must be inspected before any retry.
- `app_versions_release` — destructive; workflow
  [DESTRUCTIVE] Mutating and irreversible. Release an approved version (POST /v1/appStoreVersionReleaseRequests). Requires confirm=true and confirm_version_string equal to the live versionString.
- `app_versions_set_review_details` — write; workflow
  [WRITE] Mutating. Create or update App Review contact details, demo account, and notes (POST /v1/appStoreReviewDetails or PATCH /v1/appStoreReviewDetails/{id}). Demo account passwords are redacted from the tool result.
- `app_versions_update_age_rating` — write; workflow
  [WRITE] Mutating. Update the age rating declaration for a version's app info (PATCH /v1/ageRatingDeclarations/{id}). Pass version_id or app_info_id. Only supplied rating fields are changed.

## webhooks (8)

- `webhooks_create` — write; POST /v1/webhooks
  [WRITE] Mutating. webhooks create. Apple POST /v1/webhooks. Fields: app_id, name, url, secret, event_types, enabled.
- `webhooks_delete` — destructive; DELETE /v1/webhooks/{id}
  [DESTRUCTIVE] Mutating and irreversible. Requires confirm=true. webhooks delete. Apple DELETE /v1/webhooks/{id}. Fields: webhook_id.
- `webhooks_get` — read; GET /v1/webhooks/{id}
  [READ] webhooks get. Apple GET /v1/webhooks/{id}. Fields: webhook_id, include_app. Pagination: next_url, or follow_pages from 1 to 10.
- `webhooks_list` — read; GET /v1/apps/{id}/webhooks
  [READ] webhooks list. Apple GET /v1/apps/{id}/webhooks. Fields: app_id, limit, include_app, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `webhooks_list_deliveries` — read; GET /v1/webhooks/{id}/deliveries
  [READ] webhooks list deliveries. Apple GET /v1/webhooks/{id}/deliveries. Fields: webhook_id, delivery_state, created_after, created_before, include_event, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `webhooks_ping` — write; POST /v1/webhookPings
  [WRITE] Mutating. webhooks ping. Apple POST /v1/webhookPings. Fields: webhook_id.
- `webhooks_redeliver` — write; POST /v1/webhookDeliveries
  [WRITE] Mutating. webhooks redeliver. Apple POST /v1/webhookDeliveries. Fields: delivery_id.
- `webhooks_update` — write; PATCH /v1/webhooks/{id}
  [WRITE] Mutating. webhooks update. Apple PATCH /v1/webhooks/{id}. Fields: webhook_id, name, url, secret, event_types, enabled.

## xcode_cloud (40)

- `xcode_cloud_action_artifacts_list` — read; GET /v1/ciBuildActions/{id}/artifacts
  [READ] xcode cloud action artifacts list. Apple GET /v1/ciBuildActions/{id}/artifacts. Fields: action_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_action_build_run_get` — read; GET /v1/ciBuildActions/{id}/buildRun
  [READ] xcode cloud action build run get. Apple GET /v1/ciBuildActions/{id}/buildRun. Fields: action_id, include, builds_limit. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_action_issues_list` — read; GET /v1/ciBuildActions/{id}/issues
  [READ] xcode cloud action issues list. Apple GET /v1/ciBuildActions/{id}/issues. Fields: action_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_action_test_results_list` — read; GET /v1/ciBuildActions/{id}/testResults
  [READ] xcode cloud action test results list. Apple GET /v1/ciBuildActions/{id}/testResults. Fields: action_id, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_actions_get` — read; GET /v1/ciBuildActions/{id}
  [READ] xcode cloud actions get. Apple GET /v1/ciBuildActions/{id}. Fields: action_id, include. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_app_product_get` — read; GET /v1/apps/{id}/ciProduct
  [READ] xcode cloud app product get. Apple GET /v1/apps/{id}/ciProduct. Fields: app_id, include, primary_repositories_limit. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_artifacts_get` — read; GET /v1/ciArtifacts/{id}
  [READ] xcode cloud artifacts get. Apple GET /v1/ciArtifacts/{id}. Fields: artifact_id. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_build_run_actions_list` — read; GET /v1/ciBuildRuns/{id}/actions
  [READ] xcode cloud build run actions list. Apple GET /v1/ciBuildRuns/{id}/actions. Fields: build_run_id, limit, include, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_build_run_builds_list` — read; GET /v1/ciBuildRuns/{id}/builds
  [READ] xcode cloud build run builds list. Apple GET /v1/ciBuildRuns/{id}/builds. Fields: build_run_id, limit, version, expired, processing_state, beta_review_states, uses_non_exempt_encryption, pre_release_versions, pre_release_platforms, build_audience_types. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_build_runs_get` — read; GET /v1/ciBuildRuns/{id}
  [READ] xcode cloud build runs get. Apple GET /v1/ciBuildRuns/{id}. Fields: build_run_id, include, builds_limit. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_build_runs_start` — write; POST /v1/ciBuildRuns
  [WRITE] Mutating. xcode cloud build runs start. Apple POST /v1/ciBuildRuns. Fields: workflow_id, build_run_id, source_branch_or_tag_id, pull_request_id, clean.
- `xcode_cloud_issues_get` — read; GET /v1/ciIssues/{id}
  [READ] xcode cloud issues get. Apple GET /v1/ciIssues/{id}. Fields: issue_id. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_macos_version_xcode_versions_list` — read; GET /v1/ciMacOsVersions/{id}/xcodeVersions
  [READ] xcode cloud macos version xcode versions list. Apple GET /v1/ciMacOsVersions/{id}/xcodeVersions. Fields: macos_version_id, limit, include, macos_versions_limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_macos_versions_get` — read; GET /v1/ciMacOsVersions/{id}
  [READ] xcode cloud macos versions get. Apple GET /v1/ciMacOsVersions/{id}. Fields: macos_version_id, include, xcode_versions_limit. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_macos_versions_list` — read; GET /v1/ciMacOsVersions
  [READ] xcode cloud macos versions list. Apple GET /v1/ciMacOsVersions. Fields: limit, include, xcode_versions_limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_product_additional_repositories_list` — read; GET /v1/ciProducts/{id}/additionalRepositories
  [READ] xcode cloud product additional repositories list. Apple GET /v1/ciProducts/{id}/additionalRepositories. Fields: product_id, repository_id, limit, include, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_product_app_get` — read; GET /v1/ciProducts/{id}/app
  [READ] xcode cloud product app get. Apple GET /v1/ciProducts/{id}/app. Fields: product_id. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_product_build_runs_list` — read; GET /v1/ciProducts/{id}/buildRuns
  [READ] xcode cloud product build runs list. Apple GET /v1/ciProducts/{id}/buildRuns. Fields: product_id, build_id, sort, include, builds_limit, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_product_primary_repositories_list` — read; GET /v1/ciProducts/{id}/primaryRepositories
  [READ] xcode cloud product primary repositories list. Apple GET /v1/ciProducts/{id}/primaryRepositories. Fields: product_id, repository_id, limit, include, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_product_workflows_list` — read; GET /v1/ciProducts/{id}/workflows
  [READ] xcode cloud product workflows list. Apple GET /v1/ciProducts/{id}/workflows. Fields: product_id, include, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_products_get` — read; GET /v1/ciProducts/{id}
  [READ] xcode cloud products get. Apple GET /v1/ciProducts/{id}. Fields: product_id, include, primary_repositories_limit. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_products_list` — read; GET /v1/ciProducts
  [READ] xcode cloud products list. Apple GET /v1/ciProducts. Fields: product_type, app_id, include, primary_repositories_limit, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_scm_git_references_get` — read; GET /v1/scmGitReferences/{id}
  [READ] xcode cloud scm git references get. Apple GET /v1/scmGitReferences/{id}. Fields: git_reference_id, include. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_scm_provider_repositories_list` — read; GET /v1/scmProviders/{id}/repositories
  [READ] xcode cloud scm provider repositories list. Apple GET /v1/scmProviders/{id}/repositories. Fields: provider_id, repository_id, include, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_scm_providers_get` — read; GET /v1/scmProviders/{id}
  [READ] xcode cloud scm providers get. Apple GET /v1/scmProviders/{id}. Fields: provider_id. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_scm_providers_list` — read; GET /v1/scmProviders
  [READ] xcode cloud scm providers list. Apple GET /v1/scmProviders. Fields: limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_scm_pull_requests_get` — read; GET /v1/scmPullRequests/{id}
  [READ] xcode cloud scm pull requests get. Apple GET /v1/scmPullRequests/{id}. Fields: pull_request_id, include. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_scm_repositories_get` — read; GET /v1/scmRepositories/{id}
  [READ] xcode cloud scm repositories get. Apple GET /v1/scmRepositories/{id}. Fields: repository_id, include. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_scm_repositories_list` — read; GET /v1/scmRepositories
  [READ] xcode cloud scm repositories list. Apple GET /v1/scmRepositories. Fields: repository_id, include, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_scm_repository_git_references_list` — read; GET /v1/scmRepositories/{id}/gitReferences
  [READ] xcode cloud scm repository git references list. Apple GET /v1/scmRepositories/{id}/gitReferences. Fields: repository_id, include, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_scm_repository_pull_requests_list` — read; GET /v1/scmRepositories/{id}/pullRequests
  [READ] xcode cloud scm repository pull requests list. Apple GET /v1/scmRepositories/{id}/pullRequests. Fields: repository_id, include, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_test_results_get` — read; GET /v1/ciTestResults/{id}
  [READ] xcode cloud test results get. Apple GET /v1/ciTestResults/{id}. Fields: test_result_id. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_workflow_build_runs_list` — read; GET /v1/ciWorkflows/{id}/buildRuns
  [READ] xcode cloud workflow build runs list. Apple GET /v1/ciWorkflows/{id}/buildRuns. Fields: workflow_id, build_id, sort, include, builds_limit, limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_workflow_repository_get` — read; GET /v1/ciWorkflows/{id}/repository
  [READ] xcode cloud workflow repository get. Apple GET /v1/ciWorkflows/{id}/repository. Fields: workflow_id, include. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_workflows_create` — write; POST /v1/ciWorkflows
  [WRITE] Mutating. xcode cloud workflows create. Apple POST /v1/ciWorkflows. Fields: name, description, branch_start_condition, tag_start_condition, pull_request_start_condition, scheduled_start_condition, manual_branch_start_condition, manual_tag_start_condition, manual_pull_request_start_condition, actions.
- `xcode_cloud_workflows_get` — read; GET /v1/ciWorkflows/{id}
  [READ] xcode cloud workflows get. Apple GET /v1/ciWorkflows/{id}. Fields: workflow_id, include. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_workflows_update` — write; PATCH /v1/ciWorkflows/{id}
  [WRITE] Mutating. xcode cloud workflows update. Apple PATCH /v1/ciWorkflows/{id}. Fields: workflow_id, name, description, branch_start_condition, tag_start_condition, pull_request_start_condition, scheduled_start_condition, manual_branch_start_condition, manual_tag_start_condition, manual_pull_request_start_condition.
- `xcode_cloud_xcode_version_macos_versions_list` — read; GET /v1/ciXcodeVersions/{id}/macOsVersions
  [READ] xcode cloud xcode version macos versions list. Apple GET /v1/ciXcodeVersions/{id}/macOsVersions. Fields: xcode_version_id, limit, include, xcode_versions_limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_xcode_versions_get` — read; GET /v1/ciXcodeVersions/{id}
  [READ] xcode cloud xcode versions get. Apple GET /v1/ciXcodeVersions/{id}. Fields: xcode_version_id, include, macos_versions_limit. Pagination: next_url, or follow_pages from 1 to 10.
- `xcode_cloud_xcode_versions_list` — read; GET /v1/ciXcodeVersions
  [READ] xcode cloud xcode versions list. Apple GET /v1/ciXcodeVersions. Fields: limit, include, macos_versions_limit, next_url. Pagination: next_url, or follow_pages from 1 to 10.

