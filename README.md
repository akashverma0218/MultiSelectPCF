# Contact Multi-Select PCF

A React-based Power Apps Component Framework (PCF) control for searching active Dataverse contacts and selecting multiple contacts.

## Features

- Searches contacts by full name.
- Loads active contacts from Dataverse.
- Supports multiple selections and removing selected contacts.
- Saves selected contact IDs as a JSON array through the bound `selectedContactIds` property.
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
pac pcf push --publisher-prefix bupa
```

Replace `bupa` if your Dataverse environment uses a different publisher prefix.

## Control configuration

The control is defined in `ContactPicker/ControlManifest.Input.xml` as a virtual React control. It uses the Dataverse Web API to retrieve active contacts and binds its output to `selectedContactIds`. The output is a JSON-serialized array of contact IDs.

## Project scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the local PCF test harness |
| `npm run build` | Validate and build the control |
| `npm run lint` | Run the project linter |
| `npm run clean` | Remove generated build output |
