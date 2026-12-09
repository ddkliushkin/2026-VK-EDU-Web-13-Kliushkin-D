(() => {
    async function post(url, data) {
        const token = document.querySelector('#ajax-csrf input').value;
        const response = await fetch(url, {method: 'POST', headers: {'X-CSRFToken': token}, body: new URLSearchParams(data)});
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Ошибка запроса');
        return result;
    }
    function error(message) {
        const box = document.createElement('div');
        box.className = 'alert alert-danger'; box.textContent = message;
        document.querySelector('#ajax-alert-container').replaceChildren(box);
    }
    document.addEventListener('click', async event => {
        const button = event.target.closest('.vote-btn');
        if (!button || button.disabled) return;
        const group = button.closest('.vote-controls');
        const buttons = [...group.querySelectorAll('.vote-btn')];
        buttons.forEach(b => b.disabled = true);
        try {
            const data = await post(group.dataset.url, {vote_type: button.dataset.vote});
            const rating = group.querySelector('.vote-rating');
            rating.textContent = data.rating;
            rating.classList.remove('text-success', 'text-danger', 'text-dark');
            rating.classList.add(data.rating > 0 ? 'text-success' : data.rating < 0 ? 'text-danger' : 'text-dark');
            for (const b of buttons) {
                const active = data.user_vote === (b.dataset.vote === 'like' ? 1 : -1);
                b.classList.remove('btn-success', 'btn-danger', 'btn-outline-secondary', 'active');
                b.classList.add(active ? (b.dataset.vote === 'like' ? 'btn-success' : 'btn-danger') : 'btn-outline-secondary');
                b.classList.toggle('active', active);
            }
        } catch (e) { error(e.message); } finally { buttons.forEach(b => b.disabled = false); }
    });
    document.addEventListener('change', async event => {
        const input = event.target.closest('.correct-checkbox');
        if (!input) return;
        const boxes = [...document.querySelectorAll('.correct-checkbox')];
        boxes.forEach(b => b.disabled = true);
        try {
            const data = await post(input.dataset.url, {answer_id: input.dataset.answerId});
            for (const b of boxes) {
                const correct = String(data.answer_id) === b.dataset.answerId ? data.is_correct : (data.is_correct ? false : b.checked);
                b.checked = correct;
                const card = b.closest('.answer-card');
                card.classList.toggle('answer-correct', correct);
                card.querySelector('.correct-badge').classList.toggle('d-none', !correct);
                const label = card.querySelector('.correct-label');
                label.classList.toggle('fw-semibold', correct); label.classList.toggle('text-success', correct); label.classList.toggle('text-secondary', !correct);
                label.textContent = correct ? 'Отмечено как правильное решение' : 'Отметить ответ как правильный';
            }
        } catch (e) { input.checked = !input.checked; error(e.message); } finally { boxes.forEach(b => b.disabled = false); }
    });
})();
