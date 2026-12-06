type Options = {
	delay?: number;
	y?: number;
	threshold?: number;
};

export function reveal(node: HTMLElement, options: Options = {}) {
	const { delay = 0, y = 18, threshold = 0.15 } = options;
	node.classList.add('reveal');
	node.style.setProperty('--reveal-delay', `${delay}ms`);
	node.style.setProperty('--reveal-y', `${y}px`);

	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (entry.isIntersecting) {
					node.classList.add('reveal-visible');
					observer.unobserve(node);
				}
			}
		},
		{ threshold, rootMargin: '0px 0px -48px 0px' }
	);

	observer.observe(node);

	return {
		destroy() {
			observer.disconnect();
		}
	};
}
