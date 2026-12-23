# Multi-Select PCF

A reusable React-based Power Apps Component Framework (PCF) control for searching Dataverse records and selecting multiple records. It appears as **Multi-Select PCF** in the form designer.

## Features

- Searches records by a configured display column.
- Loads records from a configured Dataverse table.
- Displays a Fluent UI checkbox and row separator for each record.
- Includes a Select all action for records matching the current search.
- Supports multiple selections and removing selected records.
- Saves selected record IDs as a JSON array through the bound `selectedRecordIds` property.
- Uses React 16.14.0 and Fluent UI React 9.46.2 platform libraries.
- Resizes to fit available form space and viewport height.

## Prerequisites

- Node.js and npm
- Microsoft Power Platform CLI (`pac`)
- Access to the target Dataverse environment

## Install dependencies

From the project root:

```powershell
npm install
```

## Run locally

Start the PCF test harness:

```powershell
npm start
```

## Build

```powershell
npm run build
```

Optional checks:

```powershell
npm run lint
```

Build output is written to `out/controls`.

## Deploy to Dataverse

Authenticate to the target environment. Complete any browser sign-in and MFA prompts:

```powershell
pac auth create --url https://<your-environment>.crm.dynamics.com
pac auth list
```

Select the appropriate authentication profile if needed, then push the control from the project root:

```powershell
pac pcf push --publisher-prefix contoso
```

Replace `contoso` with the publisher prefix for your Dataverse environment.

## Control configuration

The control is defined in `MultiSelect/ControlManifest.Input.xml` as a virtual React control. In the form designer, configure these input properties:

| Property | Description | Default |
| --- | --- | --- |
| `entityLogicalName` | Dataverse table logical name | `contact` |
| `idColumnLogicalName` | Primary key column logical name | `contactid` |
| `displayColumnLogicalName` | Column whose values appear in the picker | `fullname` |
| `odataFilter` | Optional OData filter expression, without the `$filter=` prefix | `statecode eq 0` |

Use logical names, not display names. For example, to show accounts, set the entity to `account`, the ID column to `accountid`, and the display column to `name`. Change or clear the default filter as appropriate for that table.

The control retrieves records through the Dataverse Web API and binds its output to `selectedRecordIds`. The output is a JSON-serialized array of selected record IDs.

## Project scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the local PCF test harness |
| `npm run build` | Validate and build the control |
| `npm run lint` | Run the project linter |
| `npm run clean` | Remove generated build output |
