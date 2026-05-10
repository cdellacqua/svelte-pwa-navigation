export function pick<TObject extends object, const TKeys extends readonly (keyof TObject)[]>(
	object: TObject,
	keys: TKeys
): Pick<TObject, TKeys[number]> {
	const result = {} as Pick<TObject, TKeys[number]>;

	for (const key of keys) {
		result[key] = object[key];
	}

	return result;
}
