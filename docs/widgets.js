
// 본문 속 문제와 생각 저장

document.addEventListener("DOMContentLoaded", () => {
    // 빈칸·블록 누르기
    const st = document.createElement('style');
    st.textContent = '.draggable{user-select:none}.draggable.picked{outline:3px solid #1d4ed8;outline-offset:2px}.dropzone{cursor:pointer}.dropzone.wrong{outline:2px solid #dc2626;outline-offset:1px;background:#fef2f2}';
    document.head.appendChild(st);
    document.querySelectorAll('.feedback-msg').forEach(f => f.setAttribute('role', 'status'));

    // MCQ Check
    document.querySelectorAll('.mcq-widget').forEach(widget => {
        const options = widget.querySelectorAll('.mcq-option');
        options.forEach(opt => {
            opt.setAttribute('role', 'button');
            opt.setAttribute('tabindex', '0');
            opt.setAttribute('aria-pressed', 'false');
            
            // Allow keyboard activation
            opt.addEventListener('keydown', (e) => {
                if(e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    opt.click();
                }
            });
            opt.addEventListener('click', () => {
                options.forEach(o => {
                    o.classList.remove('selected');
                    o.setAttribute('aria-pressed', 'false');
                });
                opt.classList.add('selected');
                opt.setAttribute('aria-pressed', 'true');
            });
        });
        
        const btn = widget.querySelector('.submit-btn');
        const feedback = widget.querySelector('.feedback-msg');
        btn.addEventListener('click', () => {
            const selected = widget.querySelector('.mcq-option.selected');
            if(!selected) {
                feedback.className = 'feedback-msg error';
                feedback.innerHTML = '보기를 하나 선택해주세요.';
                return;
            }
            if(selected.dataset.correct === 'true') {
                feedback.className = 'feedback-msg success';
                feedback.innerHTML = feedback.dataset.successMsg || '<strong>맞았습니다.</strong>';
            } else {
                feedback.className = 'feedback-msg error';
                feedback.innerHTML = feedback.dataset.errorMsg || '<strong>틀렸습니다. 다시 골라 보세요.</strong>';
            }
        });
    });

    // Drag & Drop Wait Check
    document.querySelectorAll('.dnd-widget').forEach(widget => {
        const draggables = widget.querySelectorAll('.draggable');
        const dropzones = widget.querySelectorAll('.dropzone');
        let draggedItem = null;
        let picked = null;

        // 블록 순서가 정답 순서와 같으면 답이 보이므로 한 칸 돌려 놓는다
        const order = Array.from(draggables, d => d.dataset.value);
        const targets = Array.from(dropzones, d => d.dataset.target);
        if (draggables.length > 1 && order.join() === targets.join()) {
            draggables[0].parentNode.appendChild(draggables[0]);
        }

        const pick = item => {
            picked = picked === item ? null : item;
            draggables.forEach(d => {
                d.classList.toggle('picked', d === picked);
                d.setAttribute('aria-pressed', d === picked ? 'true' : 'false');
            });
        };
        const place = (dz, item) => {
            dz.textContent = item.textContent;
            dz.dataset.value = item.dataset.value;
            dz.classList.add('filled');
            dz.classList.remove('wrong');
        };
        
        draggables.forEach(d => {
            d.setAttribute('tabindex', '0');
            d.setAttribute('aria-grabbed', 'false');
            d.setAttribute('role', 'button');
            d.setAttribute('aria-pressed', 'false');
            d.addEventListener('click', () => pick(d));
            d.addEventListener('keydown', e => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(d); }
            });
            d.addEventListener('dragstart', function() { 
                draggedItem = this; 
                this.setAttribute('aria-grabbed', 'true');
            });
            d.addEventListener('dragend', function() { 
                this.setAttribute('aria-grabbed', 'false');
            });
        });
        
        dropzones.forEach(dz => {
            dz.setAttribute('tabindex', '0');
            dz.setAttribute('role', 'button');
            dz.setAttribute('aria-label', '빈칸');
            const tap = () => {
                if (!picked) return;
                place(dz, picked);
                dz.removeAttribute('aria-label');
                pick(picked);
            };
            dz.addEventListener('click', tap);
            dz.addEventListener('keydown', e => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); }
            });
            dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('dragover'); });
            dz.addEventListener('dragleave', () => dz.classList.remove('dragover'));
            dz.addEventListener('drop', function(e) {
                e.preventDefault();
                this.classList.remove('dragover');
                if(draggedItem) place(this, draggedItem);
            });
        });
        
        const btn = widget.querySelector('.submit-btn');
        const feedback = widget.querySelector('.feedback-msg');
        btn.addEventListener('click', () => {
            let correct = true;
            let allFilled = true;
            dropzones.forEach(dz => {
                if(!dz.dataset.value) allFilled = false;
                if(dz.dataset.value !== dz.dataset.target) correct = false;
            });
            dropzones.forEach(dz => dz.classList.toggle('wrong', allFilled && dz.dataset.value !== dz.dataset.target));
            if(!allFilled) {
                feedback.className = 'feedback-msg error';
                feedback.innerHTML = '모든 빈칸을 단어 블록으로 채워주세요.';
                return;
            }
            if(correct) {
                feedback.className = 'feedback-msg success';
                feedback.innerHTML = '<strong>맞았습니다.</strong>';
            } else {
                feedback.className = 'feedback-msg error';
                feedback.innerHTML = '빨간 테두리가 있는 빈칸의 낱말을 바꿔 보세요.';
            }
        });
    });

    // Short Answer Check
    document.querySelectorAll('.sa-widget').forEach(widget => {
        const btn = widget.querySelector('.submit-btn');
        const input = widget.querySelector('input');
        const feedback = widget.querySelector('.feedback-msg');
        let wrong = 0;
        
        input.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') btn.click();
        });

        btn.addEventListener('click', () => {
            const val = input.value.replace(/\s+/g, '').toLowerCase();
            const target = input.dataset.target.split(',').map(t => t.trim());
            if(val === '') {
                feedback.className = 'feedback-msg error';
                feedback.innerHTML = '정답을 입력해주세요.';
                return;
            }
            if(target.some(t => val.includes(t.replace(/\s+/g, '').toLowerCase()))) {
                feedback.className = 'feedback-msg success';
                feedback.innerHTML = '<strong>맞았습니다.</strong>';
            } else {
                feedback.className = 'feedback-msg error';
                const word = target[0];
                wrong += 1;
                feedback.textContent = wrong === 1
                    ? `첫 글자가 '${word[0]}'인 ${word.replace(/\s+/g, '').length}글자 낱말입니다.`
                    : `답은 '${word}'입니다. 본문에서 이 낱말을 설명한 곳을 다시 읽어 보세요.`;
            }
        });
    });

    // Refactored Reflection Save Logic via Delegation
    document.querySelectorAll('.reflection-submit').forEach(btn => {
        const chapterNum = btn.dataset.chapter;
        const textarea = document.getElementById(`reflection-answer-${chapterNum}`);
        
        // 예전에는 쿠키에 저장했다. 긴 글은 쿠키에 담기지 않아 localStorage 로 옮긴다.
        const key = 'reflection_' + chapterNum;
        const match = document.cookie.match(new RegExp('(^| )' + key + '=([^;]+)'));
        try {
            let saved = localStorage.getItem(key);
            if (saved === null && match) {
                saved = decodeURIComponent(match[2]);
                localStorage.setItem(key, saved);
            }
            if (match && saved !== null) document.cookie = `${key}=; max-age=0; path=/`;
            if (saved !== null && textarea) textarea.value = saved;
        } catch (e) {
            if (match && textarea) textarea.value = decodeURIComponent(match[2]);
        }

        btn.addEventListener('click', () => {
            if(!textarea) return;
            const empty = !textarea.value.trim();
            let note = empty ? '저장해 둔 글을 지웠습니다.' : '이 기기에 저장했습니다.';
            try {
                if (empty && !localStorage.getItem(key)) note = '생각을 쓴 다음 눌러 주세요.';
                else localStorage.setItem(key, textarea.value);
            } catch (e) {
                alert('저장하지 못했습니다. 글을 따로 복사해 두세요.');
                return;
            }
            const msg = document.getElementById(`save-msg-${chapterNum}`);
            if(msg) {
                msg.textContent = note;
                msg.style.display = 'block';
                setTimeout(() => { msg.style.display = 'none'; }, 3000);
            }
        });
    });
});
