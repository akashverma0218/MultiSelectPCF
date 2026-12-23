import * as React from "react";
import {
    Button,
    Checkbox,
    Divider,
    FluentProvider,
    Input,
    makeStyles,
    Popover,
    PopoverSurface,
    PopoverTrigger,
    tokens,
    webLightTheme
} from "@fluentui/react-components";
import { PickerRecord } from "./PickerRecord";

const useStyles = makeStyles({
    root: {
        alignSelf: "stretch",
        boxSizing: "border-box",
        display: "flex",
        flexGrow: 1,
        flexDirection: "column",
        gap: tokens.spacingVerticalXS,
        maxWidth: "100%",
        minWidth: 0,
        width: "100%"
    },
    searchInput: {
        boxSizing: "border-box",
        flexGrow: 1,
        width: "100%"
    },
    surface: {
        backgroundColor: "#ffffff",
        border: "1px solid #d1d1d1",
        borderRadius: "4px",
        boxSizing: "border-box",
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.18)",
        display: "flex",
        flexDirection: "column",
        gap: tokens.spacingVerticalXS,
        maxHeight: "min(60vh, 360px)",
        overflow: "hidden",
        padding: tokens.spacingVerticalS,
        width: "100%"
    },
    toolbar: {
        alignItems: "center",
        display: "flex",
        justifyContent: "space-between"
    },
    selectionCount: {
        color: tokens.colorNeutralForeground2,
        fontSize: tokens.fontSizeBase200
    },
    recordList: {
        maxHeight: "min(45vh, 300px)",
        overflowY: "auto"
    },
    recordRow: {
        alignItems: "center",
        display: "flex",
        minHeight: "36px",
        padding: `0 ${tokens.spacingHorizontalXS}`,
        ":hover": {
            backgroundColor: tokens.colorNeutralBackground1Hover
        }
    },
    recordCheckbox: {
        width: "100%"
    },
    divider: {
        marginBottom: 0,
        marginTop: 0
    },
    emptyMessage: {
        color: tokens.colorNeutralForeground2,
        fontSize: tokens.fontSizeBase200,
        padding: tokens.spacingVerticalS
    },
    selectedList: {
        boxSizing: "border-box",
        display: "flex",
        flexWrap: "wrap",
        gap: tokens.spacingHorizontalXS,
        listStyleType: "none",
        margin: 0,
        minWidth: 0,
        padding: 0,
        width: "100%"
    },
    chip: {
        alignItems: "center",
        backgroundColor: tokens.colorNeutralBackground2,
        border: `1px solid ${tokens.colorNeutralStroke2}`,
        borderRadius: tokens.borderRadiusMedium,
        boxSizing: "border-box",
        color: tokens.colorNeutralForeground1,
        display: "inline-flex",
        flex: "0 1 auto",
        fontSize: tokens.fontSizeBase200,
        gap: tokens.spacingHorizontalXS,
        maxWidth: "100%",
        minWidth: 0,
        padding: `2px ${tokens.spacingHorizontalS}`
    },
    chipLabel: {
        minWidth: 0,
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap"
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

export interface IMultiSelectControlProps {
    allocatedWidth?: number;
    recordsPromise?: Promise<PickerRecord[]>;
    configurationError?: string;
    onSelectionChange?: (ids: string[]) => void;
    savedRecordIds?: string;
}

export function MultiSelectControl(props: IMultiSelectControlProps) {
    const styles = useStyles();
    const width =
        props.allocatedWidth && props.allocatedWidth > 0
            ? `${props.allocatedWidth}px`
            : "100%";
    const [records, setRecords] = React.useState<PickerRecord[]>([]);
    const [search, setSearch] = React.useState("");
    const [selected, setSelected] = React.useState<string[]>([]);
    const [error, setError] = React.useState("");
    const [isOpen, setIsOpen] = React.useState(false);
    const filteredRecords = records.filter((record) =>
        record.label.toLowerCase().includes(search.toLowerCase())
    );
    const selectedRecords = records.filter((record) =>
        selected.includes(record.id)
    );
    const allFilteredRecordsSelected =
        filteredRecords.length > 0 &&
        filteredRecords.every((record) => selected.includes(record.id));

    const updateSelection = (ids: string[]) => {
        setSelected(ids);
        props.onSelectionChange?.(ids);
    };

    const selectAllFilteredRecords = () => {
        const selectedIds = new Set(selected);
        filteredRecords.forEach((record) => {
            if (allFilteredRecordsSelected) {
                selectedIds.delete(record.id);
            } else {
                selectedIds.add(record.id);
            }
        });
        updateSelection(Array.from(selectedIds));
    };

    const toggleRecord = (id: string, checked: boolean) => {
        const selectedIds = new Set(selected);
        if (checked) {
            selectedIds.add(id);
        } else {
            selectedIds.delete(id);
        }
        updateSelection(Array.from(selectedIds));
    };

    const handleSearchKeyDown = (
        event: React.KeyboardEvent<HTMLInputElement>
    ) => {
        if (event.nativeEvent.isComposing) {
            return;
        }

        if (event.key === "Enter") {
            event.preventDefault();
            event.stopPropagation();

            const matchingRecord = filteredRecords.find(
                (record) => !selected.includes(record.id)
            );

            if (matchingRecord) {
                updateSelection([...selected, matchingRecord.id]);
                setIsOpen(true);
            }
        } else if (event.key === "ArrowDown") {
            event.preventDefault();
            setIsOpen(true);
        } else if (event.key === "Escape") {
            setIsOpen(false);
        }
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

    // Restore saved record IDs.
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
        <FluentProvider
            applyStylesToPortals
            style={{ minWidth: 0, width }}
            theme={webLightTheme}
        >
            <div className={styles.root} style={{ minWidth: 0, width }}>
                <Popover
                    open={isOpen}
                    onOpenChange={(_, data) => setIsOpen(data.open)}
                    unstable_disableAutoFocus
                    positioning={{
                        align: "start",
                        fallbackPositions: ["above-start"],
                        matchTargetSize: "width",
                        position: "below",
                        strategy: "fixed"
                    }}
                >
                    <PopoverTrigger disableButtonEnhancement>
                        <Input
                            aria-label="Search records"
                            appearance="outline"
                            className={styles.searchInput}
                            onChange={(_, data) => {
                                setSearch(data.value);
                                setIsOpen(true);
                            }}
                            onKeyDown={handleSearchKeyDown}
                            placeholder="Search records..."
                            size="small"
                            style={{ minWidth: 0, width: "100%" }}
                            value={search}
                        />
                    </PopoverTrigger>
                    <PopoverSurface className={styles.surface}>
                        <div className={styles.toolbar}>
                            <Button
                                appearance="subtle"
                                disabled={filteredRecords.length === 0}
                                onClick={selectAllFilteredRecords}
                                size="small"
                            >
                                {allFilteredRecordsSelected ? "Deselect all" : "Select all"}
                            </Button>
                            <span className={styles.selectionCount}>
                                {selected.length} selected
                            </span>
                        </div>
                        <div className={styles.recordList} role="group" aria-label="Records">
                            {filteredRecords.length === 0 ? (
                                <div className={styles.emptyMessage} role="status">
                                    No records found.
                                </div>
                            ) : (
                                filteredRecords.map((record, index) => (
                                    <React.Fragment key={record.id}>
                                        <div className={styles.recordRow}>
                                            <Checkbox
                                                checked={selected.includes(record.id)}
                                                className={styles.recordCheckbox}
                                                label={record.label}
                                                onChange={(_, data) =>
                                                    toggleRecord(
                                                        record.id,
                                                        data.checked === true
                                                    )
                                                }
                                            />
                                        </div>
                                        {index < filteredRecords.length - 1 && (
                                            <Divider
                                                appearance="subtle"
                                                className={styles.divider}
                                            />
                                        )}
                                    </React.Fragment>
                                ))
                            )}
                        </div>
                    </PopoverSurface>
                </Popover>

                {selectedRecords.length > 0 && (
                    <ul className={styles.selectedList} aria-label="Selected records">
                        {selectedRecords.map((record) => (
                            <li className={styles.chip} key={record.id}>
                                <span className={styles.chipLabel}>{record.label}</span>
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
        </FluentProvider>
    );
}