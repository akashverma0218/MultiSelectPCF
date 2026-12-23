import { IInputs, IOutputs } from "./generated/ManifestTypes";
import { HelloWorld, IHelloWorldProps } from "./HelloWorld";
import * as React from "react";
import { PickerRecord } from "./PickerRecord";

export class ContactPicker
    implements ComponentFramework.ReactControl<IInputs, IOutputs> {

    private notifyOutputChanged: () => void;
    private records: PickerRecord[] = [];
    private recordsPromise?: Promise<PickerRecord[]>;
    private selectedRecordIds = "";
    private configurationError?: string;

    public init(
        context: ComponentFramework.Context<IInputs>,
        notifyOutputChanged: () => void,
        state: ComponentFramework.Dictionary
    ): void {
        this.notifyOutputChanged = notifyOutputChanged;

        // Read saved contact IDs from Account
        this.selectedRecordIds =
            context.parameters.selectedContactIds.raw ?? "";

        const entityLogicalName =
            (context.parameters.entityLogicalName.raw ?? "contact").trim();
        const idColumnLogicalName =
            (context.parameters.idColumnLogicalName.raw ?? "contactid").trim();
        const displayColumnLogicalName =
            (context.parameters.displayColumnLogicalName.raw ?? "fullname").trim();
        const odataFilter =
            (context.parameters.odataFilter.raw ?? "").trim();
        const logicalNamePattern = /^[A-Za-z][A-Za-z0-9_]*$/;

        if (
            !logicalNamePattern.test(entityLogicalName) ||
            !logicalNamePattern.test(idColumnLogicalName) ||
            !logicalNamePattern.test(displayColumnLogicalName)
        ) {
            this.configurationError =
                "Entity and column values must be valid Dataverse logical names.";
            return;
        }

        const query = `?$select=${idColumnLogicalName},${displayColumnLogicalName}` +
            (odataFilter ? `&$filter=${encodeURIComponent(odataFilter)}` : "");

        this.recordsPromise = context.webAPI.retrieveMultipleRecords(
            entityLogicalName,
            query
        ).then(
            (result) => {
                result.entities.forEach((record) => {
                    const id: unknown = record[idColumnLogicalName];
                    const value: unknown = record[displayColumnLogicalName];

                    if (
                        typeof id === "string" &&
                        (typeof value === "string" ||
                            typeof value === "number" ||
                            typeof value === "boolean")
                    ) {
                        this.records.push({
                            id,
                            label: String(value)
                        });
                    }
                });

                return this.records;
            },
            (error) => {
                console.error("Could not retrieve picker records.", error);
                throw error;
            }
        );
    }

    public updateView(
        context: ComponentFramework.Context<IInputs>
    ): React.ReactElement {

        const props: IHelloWorldProps = {
            recordsPromise: this.recordsPromise,
            configurationError: this.configurationError,

            // Restore saved selections
            savedRecordIds: this.selectedRecordIds,

            // Save selection changes to the bound field
            onSelectionChange: (ids) => {
                this.selectedRecordIds = JSON.stringify(ids);
                this.notifyOutputChanged();
            }
        };

        return React.createElement(HelloWorld, props);
    }

    public getOutputs(): IOutputs {
        return {
            selectedContactIds: this.selectedRecordIds
        };
    }

    public destroy(): void {
        // Cleanup if needed
    }
}