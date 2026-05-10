import { noop } from './noop.js';

type Job = {
	op: () => Promise<unknown>;
	resolve(result: unknown): void;
	reject(err: unknown): void;
};

export function makeTaskQueue() {
	let consuming = false;

	const jobs: Array<Job> = [];
	async function consume() {
		if (consuming) {
			return;
		}
		consuming = true;
		while (jobs.length > 0) {
			const job = jobs.shift()!;
			await job.op().then(job.resolve, job.reject);
		}
		consuming = false;
	}

	return {
		enqueue<T>(op: () => Promise<T>): Promise<T> {
			return new Promise((resolve, reject) => {
				jobs.push({
					op,
					resolve,
					reject
				});
				consume().catch(noop);
			});
		}
	};
}
