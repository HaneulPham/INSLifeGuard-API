export const TASK_OCCURRENCES = [
    'Daily',
    'Weekly',
    'Fortnightly',
    'Monthly',
    'Yearly'
] as const;

export type TaskOccurrence =
    typeof TASK_OCCURRENCES[number];


export const TASK_SUB_TYPES = [
    'General',
    'WelfareCheck'
] as const;

export type TaskSubType =
    typeof TASK_SUB_TYPES[number];


export const TASK_STATUSES = [
    'Active',
    'Disabled'
] as const;

export type TaskStatus =
    typeof TASK_STATUSES[number];


export const TASK_STYLES = [
    'Grid',
    'Checklist',
    'Instruction',
    'Simple',
    'ButtonLog'
] as const;

export type TaskStyle =
    typeof TASK_STYLES[number];