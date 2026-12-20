import * as React from "react";
import {
    Combobox,
    makeStyles,
    Option,
    tokens
} from "@fluentui/react-components";
import { Contact } from "./Contact";

const useStyles = makeStyles({
    root: {
        display: "flex",
        flexDirection: "column",
        gap: tokens.spacingVerticalXS,
        minWidth: 0,
        width: "min(100%, clamp(240px, 35vw, 420px))"
    },
    listbox: {
        backgroundColor: "#ffffff",
        border: "1px solid #d1d1d1",
        borderRadius: "4px",
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.18)",
        maxHeight: "min(40vh, 320px)",
        overflowY: "auto"
    },
    option: {
        fontSize: tokens.fontSizeBase200,
        minHeight: "32px",
        padding: "4px 10px"
    },
    selectedList: {
        display: "flex",
        flexWrap: "wrap",
        gap: tokens.spacingHorizontalXS,
        listStyleType: "none",
        margin: 0,
        padding: 0
    },
    chip: {
        alignItems: "center",
        backgroundColor: tokens.colorNeutralBackground2,
        border: `1px solid ${tokens.colorNeutralStroke2}`,
        borderRadius: tokens.borderRadiusMedium,
        color: tokens.colorNeutralForeground1,
        display: "inline-flex",
        fontSize: tokens.fontSizeBase200,
        gap: tokens.spacingHorizontalXS,
        maxWidth: "100%",
        padding: `2px ${tokens.spacingHorizontalS}`
    },
    removeButton: {
        backgroundColor: "transparent",
        border: 0,
        color: tokens.colorNeutralForeground2,
        cursor: "pointer",
        display: "inline-flex",
        font: "inherit",
        lineHeight: 1,
        padding: 0,
        ":hover": {
            color: tokens.colorBrandForeground1
        }
    },
    error: {
        color: tokens.colorPaletteRedForeground1,
        fontSize: tokens.fontSizeBase200
    }
});

export interface IHelloWorldProps {
    name?: string;
    contactsPromise?: Promise<Contact[]>;
    onSelectionChange?: (ids: string[]) => void;
    savedContactIds?: string;
}

export function HelloWorld(props: IHelloWorldProps) {
    const styles = useStyles();
    const [contacts, setContacts] = React.useState<Contact[]>([]);
    const [search, setSearch] = React.useState("");
    const [selected, setSelected] = React.useState<string[]>([]);
    const [error, setError] = React.useState("");
    const filteredContacts = contacts.filter((contact) =>
        contact.fullname?.toLowerCase().includes(search.toLowerCase())
    );
    const selectedContacts = contacts.filter((contact) =>
        selected.includes(contact.contactid)
    );

    const updateSelection = (ids: string[]) => {
        setSelected(ids);
        props.onSelectionChange?.(ids);
    };

    // Load contacts from Dataverse
    React.useEffect(() => {
        let active = true;

        const load = async () => {
            try {
                const result = await props.contactsPromise;

                if (active && result) {
                    setContacts(result);
                    setError("");
                }
            } catch {
                if (active) {
                    setError("Could not load contacts.");
                }
            }
        };

        void load();

        return () => {
            active = false;
        };
    }, [props.contactsPromise]);

    // Restore saved contact IDs
    React.useEffect(() => {
        try {
            const ids: unknown = JSON.parse(
               props.savedContactIds ?? "[]"
            );

            if (Array.isArray(ids)) {
                setSelected(
                    ids.filter(
                        (id: unknown): id is string =>
                            typeof id === "string"
                    )
                );
            } else {
                setSelected([]);
            }
        } catch {
            setSelected([]);
        }
    }, [props.savedContactIds]);

    return (
        <div className={styles.root}>
            <Combobox
                multiselect
                aria-label="Search and select contacts"
                appearance="outline"
                placeholder="Search contacts..."
                positioning={{
                    align: "start",
                    fallbackPositions: ["above-start"],
                    position: "below",
                    strategy: "fixed",
                    matchTargetSize: "width"
                }}
                size="small"
                value={search}
                selectedOptions={selected}
                listbox={{ className: styles.listbox }}
                onChange={(event) => setSearch(event.target.value)}
                onOptionSelect={(_, data) => {
                    updateSelection(data.selectedOptions);
                    setSearch("");
                }}
            >
                {filteredContacts.map((contact) => (
                    <Option
                        key={contact.contactid}
                        value={contact.contactid}
                        className={styles.option}
                    >
                        {contact.fullname}
                    </Option>
                ))}
            </Combobox>

            {selectedContacts.length > 0 && (
                <ul className={styles.selectedList} aria-label="Selected contacts">
                    {selectedContacts.map((contact) => (
                        <li className={styles.chip} key={contact.contactid}>
                            <span>{contact.fullname}</span>
                            <button
                                aria-label={`Remove ${contact.fullname}`}
                                className={styles.removeButton}
                                onClick={() =>
                                    updateSelection(
                                        selected.filter(
                                            (id) => id !== contact.contactid
                                        )
                                    )
                                }
                                type="button"
                            >
                                ×
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            {error && <div className={styles.error} role="alert">{error}</div>}
        </div>
    );
}