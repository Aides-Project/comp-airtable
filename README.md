# Airtable

[简体中文](README.zh-Hans.md)

## Overview

Browse a selected Airtable grid, compare stock with reorder points and approve changes one cell at a time.

Online access needs a registered public OAuth client, the signed Aides profile and any organization approval. Separate MCP access also needs reviewed dynamic registration metadata and a pinned tool descriptor. Until then the connections are unavailable.

## Features

- Inspect the selected fields, types and choices. Sort or filter a grid, page through rows and check a record's current cells. Resolve links only to visible records in the same grid.
- Add a record with one initial value. Edit or clear a single supported field on an existing record. Check the returned value and whether the row remains visible.
- Use the inventory Skill in English or Simplified Chinese. The read-only snapshot Widget shows up to four rows with a check time and links back to the grid.
- In **Edit widgets**, preview **View snapshot** at small (1×1), medium (2×1, default) or large (2×2). The preview compares sample stock counts with reorder points without reading Airtable. Live rows use the grid you authorize in the destination Area.

## Getting started

1. Install the component, enable it in an Area and choose **Airtable records** in Accounts. After access opens, sign in with OAuth. Select only the needed Base and grant read access first. If an administrator restricts integrations, request approval.
2. Open a grid in Airtable. Copy the Base, table and view IDs from its URL. In each column menu choose **Copy field ID**. Follow the [ID guide](https://support.airtable.com/articles/4688931572-finding-airtable-ids).
3. Bind one grid in the form `app…/tbl…/viw…/fld…/fld…`. Use the complete case-sensitive IDs and one to eight different visible fields. Put a label field first. Switching accounts or grids requires the appropriate binding.
4. Open **Grid records**. Inspect the field guide. Choose a sort field and condition, then refresh. For **Below another field**, select a numeric field and a threshold field of the same type. Clear the cursor after changing filters. To continue a partial page, paste the next cursor without changing filters and refresh.
5. Select a row and read its cells before editing. Choose one field, enter the new value or leave it blank and enable **Clear cell**. Review the proposed change. For a new record, select one initial field and value. Check the receipt and refresh.
6. To use the optional read-only MCP excerpt, explicitly connect **Airtable MCP excerpt** and bind its own grid. It never replaces a denied connection.

## Examples

- “List items below their reorder point and mark the five I select for purchase.” Confirm the quantity and minimum fields. Select the rows and check each previous value and existing purchase status before approving.
- “Add a record called Label rolls.” Choose the name column first, then update other cells after checking the new record.
- 「列出库存低于下限的物品，将我选中的五项标为待采购。」

## Requirements

Use Aides 0.8.6 or later with host service v1, ecosystem services v2, temporary Chat summaries and an approved online account with Base access. Interface-only accounts cannot use this grid workflow. The component has no separate fee. [Airtable plans and limits](https://support.airtable.com/articles/6292134965-getting-started-with-airtables-web-api) apply to Web API and MCP. Wait after throttling. A quota may require the next billing period. No offline copy is kept.

A page has up to 12 rows. A preview ending in … is clipped. Open the row to check exact values. An omitted field may be blank or unchecked. It is distinct from an explicit empty value or an inaccessible field. Hidden, formula and unsupported fields are read-only. Filters need simple column names. Use decimal numbers, dates in YYYY-MM-DD, UTC times in YYYY-MM-DDThh:mm:ssZ, true or false for checkboxes, and one existing choice or record ID per line for lists. Cross-table links and out-of-view link changes are blocked. Large rows can exceed the response limit. Select fewer fields.

## Permissions

[Builder Hub](https://support.airtable.com/articles/9362950318-using-builder-hub-in-airtable) OAuth with PKCE uses `schema.bases:read` for metadata and `data.records:read` for rows. Add `data.records:write` only when editing. Aides exposes no delete action. Base, table and field permissions still apply. [MCP](https://support.airtable.com/articles/9897799762-using-the-airtable-mcp-server) has separate read-only authorization. Only display and explicitly approved local model use are supported, without cloud model access, persistence, indexing, vectors or automation in Aides.

Changes can trigger Airtable automations. Verification and submission are separate, so simultaneous edits remain possible. Refresh on conflict. A verified receipt indicates readback. For acknowledgedOutsideView, Airtable acknowledged the change but the row was no longer visible. Do not infer deletion. If uncertain, check the original and activity before taking further action. Never repeat successful or unresolved changes.

Keep bindings and disabled operations on upgrade. Review new permissions separately. Disconnect in Accounts, then [revoke access](https://support.airtable.com/articles/6811769763-third-party-integrations-via-oauth-overview) under Airtable → Integrations → Third-party integrations for each connection. Uninstalling leaves Airtable records intact.

## Development

Use Node.js 24.12 or later. Set AIDES_COMPONENT_CLI to the absolute path of cli/index.mts in the [pinned tools checkout](https://github.com/Aides-Project/components/tree/62a415fbe88026cf3556d43ffaf778fe7aac7020). The release pin predates this unreleased source. To check this branch, use a matching CLI and SDK checkout that supports `connectors/` and `widgetPresentation` v1.

~~~sh
node "$AIDES_COMPONENT_CLI" inspect
node "$AIDES_COMPONENT_CLI" validate
node "$AIDES_COMPONENT_CLI" locales
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node --test test/*.test.mjs
node "$AIDES_COMPONENT_CLI" publication check
node "$AIDES_COMPONENT_CLI" publication check --version 1.0.0
node "$AIDES_COMPONENT_CLI" package
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
~~~

Preview both pages with test/fixtures/preview.json in English and Simplified Chinese. Check empty, denied and error states separately. Run EcoN08AirtableTests against the paired host. Test revocation, hidden cells, changed roles and missing receipts in an authorized sandbox before distribution.

## Contributing

Follow the [contribution guide](CONTRIBUTING.md) and [changelog](CHANGELOG.md). Keep synthetic examples outside the package.

## License

[MIT](LICENSE)
