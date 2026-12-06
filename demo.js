document.addEventListener('DOMContentLoaded', () => {
    const by = id => document.getElementById(id);
    by('start').onclick = by('point').onclick = () => Unform.point();
    by('review').onclick = () => { const u = new URL(location.href); u.searchParams.set('unform', 'review'); location.href = u.href; };
    by('list').onclick = () => Unform.dashboard();
    by('saveAction').onclick = () => { by('demo-message').textContent = 'Changes saved in the sample workspace.'; Unform.celebrate('Changes saved', by('saveAction')); };
    by('exportAction').onclick = () => { by('demo-message').textContent = 'The sample export is deliberately unresponsive. Try clicking three times quickly.'; };
    document.querySelectorAll('.mock-nav').forEach(b => b.addEventListener('click', () => { document.querySelectorAll('.mock-nav').forEach(x => x.classList.remove('mock-active')); b.classList.add('mock-active'); by('demo-message').textContent = 'Sample workspace: ' + b.textContent.trim(); }));
});
