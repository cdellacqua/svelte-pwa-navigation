export function noexcept(op: () => void): void {
	try {
		op();
	} catch {
		return;
	}
}
