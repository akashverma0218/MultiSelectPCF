import { IInputs, IOutputs } from "./generated/ManifestTypes";
import { HelloWorld, IHelloWorldProps } from "./HelloWorld";
import * as React from "react";
import { Contact } from "./Contact";

export class ContactPicker
    implements ComponentFramework.ReactControl<IInputs, IOutputs> {

    private notifyOutputChanged: () => void;
    private contacts: Contact[] = [];
    private contactsPromise?: Promise<Contact[]>;
    private selectedContactIds = "";

    public init(
        context: ComponentFramework.Context<IInputs>,
        notifyOutputChanged: () => void,
        state: ComponentFramework.Dictionary
    ): void {
        this.notifyOutputChanged = notifyOutputChanged;

        // Read saved contact IDs from Account
        this.selectedContactIds =
            context.parameters.selectedContactIds.raw ?? "";

        // Fetch active contacts
        this.contactsPromise = context.webAPI.retrieveMultipleRecords(
            "contact",
            "?$select=fullname,contactid&$filter=statecode eq 0"
        ).then(
            (records) => {
                records.entities.forEach((record) => {
                    const id: unknown = record.contactid;
                    const name: unknown = record.fullname;

                    if (
                        typeof id === "string" &&
                        typeof name === "string"
                    ) {
                        this.contacts.push({
                            contactid: id,
                            fullname: name
                        });
                    }
                });

                return this.contacts;
            },
            (error) => {
                console.log(error);
                throw error;
            }
        );
    }

    public updateView(
        context: ComponentFramework.Context<IInputs>
    ): React.ReactElement {

        const props: IHelloWorldProps = {
            name: "Contact picker",
            contactsPromise: this.contactsPromise,

            // Restore saved selections
            savedContactIds: this.selectedContactIds,

            // Save selection changes to the bound field
            onSelectionChange: (ids) => {
                this.selectedContactIds = JSON.stringify(ids);
                this.notifyOutputChanged();
            }
        };

        return React.createElement(HelloWorld, props);
    }

    public getOutputs(): IOutputs {
        return {
            selectedContactIds: this.selectedContactIds
        };
    }

    public destroy(): void {
        // Cleanup if needed
    }
}