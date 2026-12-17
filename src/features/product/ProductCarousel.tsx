import { RiArrowsArrowLeftLine, RiArrowsArrowRightLine } from 'solid-icons/ri';
import { For, type ParentProps, Show, createSignal, onCleanup, onMount } from 'solid-js';
import { SquareIconButton } from '~/components/ui/Button.tsx';
import { PageHeading, PageSection } from '~/components/ui/PageSection.tsx';

export const GAP = 16; // gap-4
const HEADING_ID = 'product-carousel-heading';

export default function ProductCarouselSection(
	props: ParentProps<{
		heading: string;
		types?: string[];
	}>,
) {
	let list: HTMLDivElement | undefined;
	const [activeType, setActiveType] = createSignal('todos');
	const [atStart, setAtStart] = createSignal(true);
	const [atEnd, setAtEnd] = createSignal(false);

	const updateArrows = () => {
		if (!list) return;
		setAtStart(list.scrollLeft <= 0);
		setAtEnd(Math.ceil(list.scrollLeft + list.clientWidth) >= list.scrollWidth);
	};

	const filterBy = (type: string) => {
		if (!list) return;
		setActiveType(type);

		list.querySelectorAll<HTMLLIElement>('li').forEach((item) => {
			item.hidden = type !== 'todos' && item.dataset.type !== type;
		});

		list.scrollTo({ left: 0 });
		updateArrows();
	};

	const scroll = (delta: number) => {
		if (!list) return;

		const item = list.querySelector('li:not([hidden])');
		const itemWidth = (item?.getBoundingClientRect().width ?? 300) + GAP;
		const numCards = Math.max(Math.floor(list.clientWidth / itemWidth), 1);

		list.scrollBy({ left: numCards * itemWidth * delta, behavior: 'smooth' });
	};

	onMount(() => {
		updateArrows();
		window.addEventListener('resize', updateArrows);
		onCleanup(() => window.removeEventListener('resize', updateArrows));
	});

	return (
		<PageSection id="products" aria-labelledby={HEADING_ID}>
			<div class="flex items-center justify-between gap-2">
				<PageHeading id={HEADING_ID}>{props.heading}</PageHeading>
				<Show when={!(atStart() && atEnd())}>
					<div class="flex gap-2">
						<SquareIconButton onClick={() => scroll(-1)} disabled={atStart()}>
							<RiArrowsArrowLeftLine />
							<span class="sr-only">Desplázate hacia la izquierda</span>
						</SquareIconButton>
						<SquareIconButton onClick={() => scroll(1)} disabled={atEnd()}>
							<RiArrowsArrowRightLine />
							<span class="sr-only">Desplázate hacia la derecha</span>
						</SquareIconButton>
					</div>
				</Show>
			</div>
			<Show when={(props.types?.length ?? 0) > 1}>
				<div class="mb-4 flex flex-wrap gap-2">
					<For each={['todos', ...(props.types ?? [])]}>
						{(type) => (
							<button
								type="button"
								class="cursor-pointer rounded-full border border-theme-base-300 px-4 py-1 capitalize dark:border-theme-base-600"
								classList={{ 'font-bold ring-2 ring-current': activeType() === type }}
								aria-pressed={activeType() === type}
								onClick={() => filterBy(type)}
							>
								{type}
							</button>
						)}
					</For>
				</div>
			</Show>
			<div onScroll={updateArrows} class="snap-x snap-mandatory overflow-x-auto sm:snap-none" ref={list}>
				{props.children}
			</div>
		</PageSection>
	);
}