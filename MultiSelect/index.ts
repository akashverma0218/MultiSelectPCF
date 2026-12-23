import { IInputs, IOutputs } from "./generated/ManifestTypes";
import {
    IMultiSelectControlProps,
    MultiSelectControl
} from "./MultiSelectControl";
import * as React from "react";
import { PickerRecord } from "./PickerRecord";

export class MultiSelectPCF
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
        context.mode.trackContainerResize(true);

        // Read previously selected record IDs.
        this.selectedRecordIds =
            context.parameters.selectedRecordIds.raw ?? "";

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

        const props: IMultiSelectControlProps = {
            allocatedWidth: context.mode.allocatedWidth,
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

        return React.createElement(MultiSelectControl, props);
    }

    public getOutputs(): IOutputs {
        return {
            selectedRecordIds: this.selectedRecordIds
        };
    }

    public destroy(): void {
        // Cleanup if needed
    }
}