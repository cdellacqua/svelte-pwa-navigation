<script lang="ts">
	import BackgroundSurface from '$lib/presentation/overlay/surfaces/BackgroundSurface.svelte';
	import { getOverlayCtx, type DragEdge } from '../../lib/index.js';
	import DemoDialog from './DemoDialog.svelte';
	import DemoOverlay from './DemoOverlay.svelte';
	import DemoFilterSheet from './DemoFilterSheet.svelte';
	import DemoEdgeSheet from './DemoEdgeSheet.svelte';
	import EdgePicker from './EdgePicker.svelte';
	import DemoSheet from './DemoSheet.svelte';

	let {
		stackIndex
	}: {
		stackIndex: number;
	} = $props();

	const overlay = getOverlayCtx();
	let lastResult = $state('No overlay dismissed yet.');
	let sheetEdge = $state<DragEdge>('right');
	const stackIndexLabel = $derived(stackIndex.toFixed(2));

	async function openDialog(): Promise<void> {
		const result = await overlay.present(DemoDialog, {
			title: 'Discard draft order?',
			body: 'This dialog is running through OverlayHost and resolves back to the caller.'
		});

		lastResult = result.kind;
	}

	async function openDialogWithoutAnimation(): Promise<void> {
		const result = await overlay.present(
			DemoDialog,
			{
				title: 'Discard draft order?',
				body: 'This dialog is running through OverlayHost and resolves back to the caller.'
			},
			{
				animated: false
			}
		);

		lastResult = result.kind;
	}

	async function openNonDismissibleDialog(): Promise<void> {
		const result = await overlay.present(
			DemoDialog,
			{
				title: 'Accept the new terms?',
				body: 'This dialog can only be closed with one of its buttons.'
			},
			{
				dismissible: false
			}
		);

		lastResult = result.kind;
	}

	async function openScrollableDialog(): Promise<void> {
		const result = await overlay.present(DemoDialog, {
			title: 'Review checkout policy changes',
			body: 'This dialog intentionally includes enough copy to force the host surface to scroll so we can verify the bounded dialog presentation behaves correctly.',
			sections: [
				'Customers who placed an order before the policy update keep their original fulfillment window, even if the warehouse later transitions that product family to appointment-only pickup.',
				'For made-to-order items, payment authorization is still captured immediately, but the cancellation window extends until the fabrication queue marks the order as cutting or assembly in progress.',
				'If an address validation failure occurs after payment capture, the order remains reserved for forty-eight hours while the customer updates delivery details or selects an alternate destination.',
				'Large-item deliveries require an adult to be present for inspection, and any exception request must be approved before the final route lock to avoid dispatching an undersized crew.',
				'Orders containing hazardous materials may ship separately, which means the delivery estimate shown in the summary can diverge from the earliest package that actually leaves the distribution center.',
				'Refund timing still depends on the original payment rail, so split tenders can produce staggered reimbursements when one leg clears back to a card and the other returns to store credit.',
				'If inventory is reallocated due to a supplier recall, the customer should receive a replacement proposal before the order is canceled automatically, unless the original item was marked final sale.',
				'Backordered accessories remain attached to the original order number unless the customer explicitly asks for a partial shipment, in which case freight and signature requirements are recalculated.',
				'International forwarding addresses are blocked for warranty-sensitive devices, and support should prompt the customer to provide a domestic inspection address before reopening fulfillment.',
				'Any manual override performed by support must be written to the order timeline with the policy clause that justified it so later disputes can be reconciled against the same source of truth.'
			]
		});

		lastResult = result.kind;
	}

	async function openOverlay(): Promise<void> {
		const result = await overlay.present(
			DemoOverlay,
			{
				title: 'Recommended delivery update',
				body: 'This surface uses the default overlay presentation so the host can animate it without dialog scaling or sheet dragging.'
			},
			{
				dismissible: true
			}
		);

		lastResult = result.kind;
	}

	async function openSheet(): Promise<void> {
		const result = await overlay.present(
			DemoSheet,
			{
				title: 'Choose shipping speed',
				currentMethod: 'Express'
			},
			{
				dismissible: true
			}
		);

		lastResult = result.kind;
	}

	async function openScrollableSheet(): Promise<void> {
		const result = await overlay.present(
			DemoSheet,
			{
				title: 'Finalize bulky-order delivery',
				currentMethod: 'Courier',
				body: 'This sheet intentionally includes enough content to validate bounded scrolling without losing the drag handle or action choices.',
				sections: [
					'Orders containing oversized items may require a route audit before dispatch, especially when the chosen address has limited elevator access or loading-zone restrictions.',
					'If the customer asks for room-of-choice placement, the delivery crew must confirm stair clearance in advance so the route can be staffed with the right lift equipment.',
					'Weather holds longer than twenty-four hours should trigger a customer update, but the original appointment window remains reserved until operations formally rebooks it.',
					'Signature-required shipments can still be left with a concierge only when the building participates in the approved chain-of-custody program and the device category is not excluded.',
					'Orders split across multiple fulfillment centers may arrive on different trucks, which means support should avoid promising a single handoff unless dispatch has merged the stops.',
					'Hazardous accessories must stay sealed in their compliance packaging through final handoff, and the driver notes should call out any customer request that conflicts with that rule.',
					'If assembly service is attached, the delivery appointment should stay in the premium lane even when the shipping method is later downgraded to reduce carrier cost.',
					'Any manual rate override needs to record the service exception that justified it so later claims can reconcile the promised service level against the actual route plan.'
				]
			},
			{
				dismissible: true
			}
		);

		lastResult = result.kind;
	}

	async function openFilterSheet(size: 'content' | 'fill'): Promise<void> {
		const result = await overlay.present<string, { size: 'content' | 'fill' }>(DemoFilterSheet, {
			size
		});

		lastResult = result.kind === 'done' ? result.value : result.kind;
	}

	async function openEdgeSheet(): Promise<void> {
		const result = await overlay.present(DemoEdgeSheet, { initialEdge: sheetEdge });

		lastResult = result.kind;
	}
</script>

<BackgroundSurface>
	<div class="demo-shell" data-overlay-active={stackIndex !== -1}>
		<section class="hero-card">
			<p class="eyebrow">Demo Route</p>
			<h1>OverlayHost Demo</h1>
			<p>
				This route exercises the current public surface directly: a host at the page root, a child
				component calling <code>useOverlay()</code>, and explicit presentation options passed at the
				call site.
			</p>
			<div class="actions">
				<button type="button" onclick={openDialog}>Open dialog</button>
				<button type="button" class="secondary" onclick={openDialogWithoutAnimation}
					>Open dialog without animation</button
				>
				<button type="button" class="secondary" onclick={openNonDismissibleDialog}
					>Open non-dismissible dialog</button
				>
				<button type="button" class="secondary" onclick={openScrollableDialog}
					>Open long dialog</button
				>
				<button type="button" class="secondary" onclick={openOverlay}>Open overlay</button>
				<button type="button" class="secondary" onclick={openSheet}>Open sheet</button>
				<button type="button" class="secondary" onclick={openScrollableSheet}
					>Open long sheet</button
				>
				<button type="button" class="secondary" onclick={() => openFilterSheet('fill')}
					>Open filter sheet (fill)</button
				>
				<button type="button" class="secondary" onclick={() => openFilterSheet('content')}
					>Open filter sheet (content)</button
				>
			</div>
			<div class="actions">
				<EdgePicker bind:edge={sheetEdge} />
				<button type="button" class="secondary" onclick={openEdgeSheet}>Open edge sheet</button>
			</div>
		</section>

		<section class="status-grid">
			<article>
				<h2>Background State</h2>
				<p>{stackIndex !== -1 ? 'Overlay is active' : 'No overlay is currently active'}</p>
			</article>
			<article>
				<h2>Stack index</h2>
				<p>{stackIndexLabel}</p>
			</article>
			<article>
				<h2>Last Result</h2>
				<p>{lastResult}</p>
			</article>
		</section>
	</div>
</BackgroundSurface>

<style>
	:global(body) {
		margin: 0;
		font-family: 'Avenir Next', 'Segoe UI', sans-serif;
		background:
			radial-gradient(circle at top, rgb(255 228 196 / 0.6), transparent 30%),
			linear-gradient(180deg, #fcfbf7 0%, #efe7dc 100%);
		color: #1e1d1a;
	}

	.demo-shell {
		box-sizing: border-box;
		block-size: 100dvh;
		overflow-y: auto;
		overscroll-behavior-y: contain;
		padding: 3rem 1.25rem 4rem;
	}

	.demo-shell :global(*) {
		box-sizing: border-box;
	}

	.hero-card,
	.status-grid article {
		border: 1px solid rgb(97 71 45 / 0.16);
		border-radius: 1.5rem;
		background: rgb(255 252 247 / 0.86);
		box-shadow: 0 18px 50px rgb(66 44 18 / 0.08);
		backdrop-filter: blur(8px);
	}

	.hero-card {
		max-width: 52rem;
		margin: 0 auto;
		padding: 1.75rem;
	}

	.eyebrow {
		margin: 0 0 0.5rem;
		font-size: 0.82rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: #8b5e34;
	}

	h1,
	h2,
	p {
		margin-top: 0;
	}

	h1 {
		font-size: clamp(2.5rem, 6vw, 4.75rem);
		line-height: 0.95;
		margin-bottom: 0.75rem;
	}

	p {
		line-height: 1.6;
	}

	.actions {
		display: flex;
		gap: 0.75rem;
		flex-wrap: wrap;
		margin-top: 1.5rem;
	}

	button {
		border: 0;
		border-radius: 999px;
		padding: 0.85rem 1.3rem;
		font: inherit;
		font-weight: 600;
		background: #1f2937;
		color: #fff7ed;
		cursor: pointer;
	}

	button.secondary {
		background: #c96f3b;
	}

	.status-grid {
		max-width: 52rem;
		margin: 1rem auto 0;
		display: grid;
		gap: 1rem;
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}

	.status-grid article {
		padding: 1.25rem;
	}

	.status-grid h2 {
		font-size: 1rem;
		margin-bottom: 0.5rem;
	}

	.status-grid p {
		margin-bottom: 0;
	}

	@media (max-width: 820px) {
		.status-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
