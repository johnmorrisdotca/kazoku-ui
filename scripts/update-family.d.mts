export function compareVersions(a: string, b: string): number;
export function withVersion(text: string, version: string): string;
export function withMarkers(readme: string, start: string, end: string): string;
export function withPins(text: string, template: string, count: number): string;
export function verdict(runs: { status: string; conclusion: string; workflowName: string }[]): string;
