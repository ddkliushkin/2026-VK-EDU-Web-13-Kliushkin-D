(() => {
    const input = document.querySelector('#question-search');
    const results = document.querySelector('#search-results');
    let timer, controller, version = 0;
    function hide() { results.classList.add('d-none'); results.replaceChildren(); }
    async function search() {
        const current = ++version;
        controller?.abort();
        const q = input.value.trim();
        if (q.length < 2) { hide(); return; }
        controller = new AbortController();
        try {
            const response = await fetch(input.dataset.url + '?' + new URLSearchParams({q}), {signal: controller.signal});
            if (!response.ok) throw new Error('search');
            const data = await response.json();
            if (current !== version) return;
            results.replaceChildren();
            for (const item of data.results) {
                const link = document.createElement('a');
                link.className = 'list-group-item list-group-item-action';
                link.href = item.url;
                link.textContent = item.title;
                results.append(link);
            }
            if (!data.results.length) {
                const empty = document.createElement('span');
                empty.className = 'list-group-item text-muted';
                empty.textContent = 'Ничего не найдено';
                results.append(empty);
            }
            results.classList.remove('d-none');
        } catch (error) { if (error.name !== 'AbortError' && current === version) hide(); }
    }
    input.addEventListener('input', () => {
        clearTimeout(timer); ++version; controller?.abort(); hide();
        timer = setTimeout(search, 350);
    });
    input.form.addEventListener('submit', event => { event.preventDefault(); clearTimeout(timer); search(); });
    document.addEventListener('click', event => {
        if (!input.form.contains(event.target)) { clearTimeout(timer); ++version; controller?.abort(); hide(); }
    });
})();
