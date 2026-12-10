(() => {
    const list = document.querySelector('#live-answers');
    if (!list || typeof Centrifuge === 'undefined') return;
    const centrifuge = new Centrifuge(list.dataset.ws, {
        token: list.dataset.token,
        getToken: async () => {
            const response = await fetch(list.dataset.tokenUrl);
            if (!response.ok) throw new Error('token');
            return (await response.json()).token;
        }
    });
    const subscription = centrifuge.newSubscription(list.dataset.channel);
    let pending = Promise.resolve();
    subscription.on('publication', () => {
        if (list.dataset.page !== '1') {
            alert('Появился новый ответ. Обновите страницу, чтобы увидеть его.');
            return;
        }
        pending = pending.then(async () => {
            const response = await fetch(list.dataset.url, {cache: 'no-store'});
            if (!response.ok) throw new Error('answers');
            const data = await response.json();
            list.innerHTML = data.html;
            document.querySelector('#answers').textContent = `Ответы (${data.count})`;
            document.querySelector('#answer-count').textContent = `Всего ответов: ${data.count}`;
        }).catch(() => alert('Появился новый ответ. Обновите страницу.'));
    });
    subscription.subscribe();
    centrifuge.connect();
})();
