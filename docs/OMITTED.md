# Tools deliberately not ported

These asc-mcp tools are not exposed. Priority compound workflows (metadata,
screenshots, review submission, sales reports) are implemented separately and
are not listed here. Asset-library preflight, Xcode Cloud deletion receipts,
inline price schedules, multi-company switching, and the local webhook receiver
are omitted so this server never sends a half-built JSON:API document.

## assets

- `assets_get_library` (compound, read): compound workflow was not ported
- `assets_get_reference_data` (compound, read): compound workflow was not ported
- `assets_get_image` (compound, read): compound workflow was not ported
- `assets_get_video` (compound, read): compound workflow was not ported
- `assets_get_placement` (compound, read): compound workflow was not ported
- `assets_list_images` (compound, read): compound workflow was not ported
- `assets_list_videos` (compound, read): compound workflow was not ported
- `assets_list_placements` (compound, read): compound workflow was not ported
- `assets_prepare_change` (compound, local): compound workflow was not ported
- `assets_apply_change` (compound, destructive): compound workflow was not ported
- `assets_get_operation` (compound, local): compound workflow was not ported

## auth

- `auth_generate_token` (local, local): local workflow was not ported
- `auth_refresh_token` (local, local): local workflow was not ported
- `auth_token_status` (local, local): local workflow was not ported
- `auth_validate_token` (local, local): local workflow was not ported

## beta_groups

- `beta_groups_get_recruitment_criteria` (compound, read): compound workflow was not ported
- `beta_groups_create_recruitment_criteria` (compound, write): compound workflow was not ported
- `beta_groups_update_recruitment_criteria` (compound, write): compound workflow was not ported
- `beta_groups_delete_recruitment_criteria` (compound, destructive): compound workflow was not ported
- `beta_groups_check_recruitment_compatibility` (compound, read): compound workflow was not ported

## build_uploads

- `build_uploads_create` (compound, write): compound workflow was not ported
- `build_uploads_reserve_file` (compound, write): compound workflow was not ported
- `build_uploads_commit_file` (compound, write): compound workflow was not ported
- `build_uploads_upload_file` (compound, write): upload workflow could not be normalized

## company

- `company_current` (local, local): local workflow was not ported
- `company_list` (local, local): local workflow was not ported
- `company_switch` (local, write): local workflow was not ported

## export_compliance

- `export_compliance_attach_build_declaration` (compound, write): compound workflow was not ported
- `export_compliance_check_release_readiness` (compound, read): compound workflow was not ported
- `export_compliance_create_document` (compound, write): upload workflow could not be normalized
- `export_compliance_get_build_declaration` (compound, read): compound workflow was not ported
- `export_compliance_inspect_document` (compound, read): compound workflow was not ported
- `export_compliance_upload_document` (compound, write): compound workflow was not ported

## iap

- `iap_get_availability` (compound, read): compound workflow was not ported
- `iap_pricing_summary` (compound, read): compound workflow was not ported

## pricing

- `pricing_create_availability` (direct, write): derived input /data/relationships/territoryAvailabilities/data/*/id depends on local:inlineTerritoryAvailabilityId
- `pricing_list_territory_availability` (compound, read): compound workflow was not ported
- `pricing_set_price_schedule` (direct, write): derived input /data/relationships/manualPrices/data/*/id depends on local:inlinePriceIds

## promoted

- `promoted_delete_image` (local, read): local workflow was not ported
- `promoted_get_image` (local, read): local workflow was not ported
- `promoted_get_image_for_purchase` (local, read): local workflow was not ported
- `promoted_reorder` (compound, write): compound workflow was not ported
- `promoted_upload_image` (local, read): local workflow was not ported

## subscriptions

- `subscriptions_inventory` (compound, read): compound workflow was not ported
- `subscriptions_list_retention_offers` (compound, read): compound workflow was not ported

## webhooks

- `webhooks_parse_payload` (local, local): local workflow was not ported
- `webhooks_triage_event` (local, local): local workflow was not ported
- `webhooks_verify_signature` (local, local): local workflow was not ported

## xcode_cloud

- `xcode_cloud_products_delete` (compound, destructive): compound workflow was not ported
- `xcode_cloud_workflows_delete` (compound, destructive): compound workflow was not ported
