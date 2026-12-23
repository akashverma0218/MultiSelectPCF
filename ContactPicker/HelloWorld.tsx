import * as React from "react";
import {
    Combobox,
    makeStyles,
    Option,
    tokens
} from "@fluentui/react-components";
import { PickerRecord } from "./PickerRecord";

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
    recordsPromise?: Promise<PickerRecord[]>;
    configurationError?: string;
    onSelectionChange?: (ids: string[]) => void;
    savedRecordIds?: string;
}

export function HelloWorld(props: IHelloWorldProps) {
    const styles = useStyles();
    const [records, setRecords] = React.useState<PickerRecord[]>([]);
    const [search, setSearch] = React.useState("");
    const [selected, setSelected] = React.useState<string[]>([]);
    const [error, setError] = React.useState("");
    const filteredRecords = records.filter((record) =>
        record.label.toLowerCase().includes(search.toLowerCase())
    );
    const selectedRecords = records.filter((record) =>
        selected.includes(record.id)
    );

    const updateSelection = (ids: string[]) => {
        setSelected(ids);
        props.onSelectionChange?.(ids);
    };

    // Load configured records from Dataverse
    React.useEffect(() => {
        if (props.configurationError) {
            setRecords([]);
            setError(props.configurationError);
            return;
        }

        if (!props.recordsPromise) {
            setRecords([]);
            setError("Record query is not configured.");
            return;
        }

        let active = true;

        const load = async () => {
            try {
                const result = await props.recordsPromise;

                if (active && result) {
                    setRecords(result);
                    setError("");
                }
            } catch {
                if (active) {
                    setRecords([]);
                    setError(
                        "Could not load records. Check the entity, columns, and OData filter."
                    );
                }
            }
        };

        void load();

        return () => {
            active = false;
        };
    }, [props.configurationError, props.recordsPromise]);

    // Restore saved contact IDs
    React.useEffect(() => {
        try {
            const ids: unknown = JSON.parse(
               props.savedRecordIds ?? "[]"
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
    }, [props.savedRecordIds]);

    return (
        <div className={styles.root}>
            <Combobox
                multiselect
                aria-label="Search and select records"
                appearance="outline"
                placeholder="Search records..."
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
                {filteredRecords.map((record) => (
                    <Option
                        key={record.id}
                        value={record.id}
                        className={styles.option}
                    >
                        {record.label}
                    </Option>
                ))}
            </Combobox>

            {selectedRecords.length > 0 && (
                <ul className={styles.selectedList} aria-label="Selected records">
                    {selectedRecords.map((record) => (
                        <li className={styles.chip} key={record.id}>
                            <span>{record.label}</span>
                            <button
                                aria-label={`Remove ${record.label}`}
                                className={styles.removeButton}
                                onClick={() =>
                                    updateSelection(
                                        selected.filter(
                                            (id) => id !== record.id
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