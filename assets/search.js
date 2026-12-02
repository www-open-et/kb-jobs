(() => {
    const section = document.querySelector('.listings');
    const root = section.dataset.root;
    const input = document.querySelector('#query');
    const grid = document.querySelector('#jobs');
    const count = document.querySelector('#result-count');
    const initial = grid.innerHTML;
    const initialCount = count.textContent;
    let data;
    let revision = 0;
    function element(tag, className, text) {
        const node = document.createElement(tag);
        node.className = className;
        node.textContent = text;
        return node;
    }
    function card(job) {
        const article = element('article', 'card', '');
        const top = element('div', 'card-top', '');
        top.append(element('span', 'category', job.category), element('span', 'arrow', '↗'));
        const heading = document.createElement('h3');
        const link = element('a', '', job.title);
        link.href = `${root}jobs/${encodeURIComponent(job.id)}/`;
        heading.append(link);
        const bottom = element('div', 'card-bottom', '');
        bottom.append(element('time', '', job.date), element('span', '', 'View opportunity →'));
        article.append(top, heading, element('p', 'location', job.location), bottom);
        return article;
    }
    async function search() {
        const current = ++revision;
        const query = input.value.trim().toLocaleLowerCase();
        document.querySelector('#empty').hidden = true;
        if (!query) {
            grid.innerHTML = initial;
            count.textContent = initialCount;
            document.querySelector('#pagination').hidden = false;
            return;
        }
        count.textContent = 'Searching the local snapshot…';
        try {
            if (!data) {
                const response = await fetch(`${root}search-index.json`);
                if (!response.ok) throw new Error('Search index unavailable');
                data = await response.json();
            }
            if (current !== revision) return;
            const terms = query.split(/\s+/);
            const matches = data.filter((job) => {
                const text = `${job.title} ${job.location} ${job.category} ${job.description}`.toLocaleLowerCase();
                return terms.every((term) => text.includes(term));
            });
            grid.replaceChildren(...matches.map(card));
            count.textContent = `${matches.length} matching opportunities`;
            document.querySelector('#empty').hidden = matches.length !== 0;
            document.querySelector('#pagination').hidden = true;
        } catch {
            if (current === revision) count.textContent = 'Search could not load. Browse using the page links below.';
        }
    }
    document.querySelector('#search-form').addEventListener('submit', (event) => {
        event.preventDefault();
        void search();
    });
    let debounce;
    input.addEventListener('input', () => {
        clearTimeout(debounce);
        debounce = setTimeout(search, 200);
    });
})();
