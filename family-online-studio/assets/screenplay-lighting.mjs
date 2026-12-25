const title = 'إضاءات السيناريو';
const reference = 'https://www.instagram.com/p/Dguy5xPCAXQ/?img_index=';
const arabicNumber = new Intl.NumberFormat('ar-KW', { numberingSystem: 'arab' });

export const techniques = {
  split: {
    name: 'الإضاءة المنقسمة', english: 'Split Light', slide: 4,
    setup: 'يأتي الضوء من جانب الوجه بزاوية قريبة من ٩٠ درجة. يُضاء نصف الوجه ويبقى النصف الآخر في الظل.',
    description: source => source
      ? `يأتي الضوء من ${source} ويكشف نصف الوجه. النصف الآخر غارق في الظل.`
      : 'ضوء جانبي يكشف نصف الوجه. النصف الآخر غارق في الظل.',
  },
  rembrandt: {
    name: 'إضاءة رامبرانت', english: 'Rembrandt Light', slide: 3,
    setup: 'يوضع الضوء أعلى الوجه وإلى جانبه حتى يظهر مثلث صغير من الضوء تحت عين الجهة المظللة.',
    description: source => `يسقط الضوء ${source ? `من ${source} ` : 'من أعلى وإلى الجانب '}على الوجه. مثلث صغير مضاء تحت العين في الجهة المظللة.`,
  },
  highKey: {
    name: 'إضاءة ساطعة قليلة التباين', english: 'High Key', slide: 6,
    setup: 'تغمر الإضاءة المنتشرة المشهد وتخفف حدة الظلال لإبقاء التفاصيل واضحة.',
    description: source => `ضوء ناعم${source ? ` من ${source}` : ''} يغمر المكان. تبقى ملامح الوجوه واضحة حتى في الظل.`,
  },
  rim: {
    name: 'إضاءة الحواف', english: 'Rim Light', slide: 2,
    setup: 'يوضع مصدر الضوء خلف الشخصية ليضيء حواف الرأس أو الكتفين ويفصلها عن الخلفية.',
    description: source => `ضوء من ${source || 'الخلف'} يرسم حافة رفيعة حول الكتفين ويفصلهما عن العتمة.`,
  },
  butterfly: {
    name: 'إضاءة الفراشة', english: 'Butterfly Light', slide: 5,
    setup: 'يوضع الضوء أمام الوجه وفوقه. يظهر ظل صغير تحت الأنف وتشع الوجنتان.',
    description: source => `يهبط الضوء${source ? ` من ${source}` : ' من الأمام'} على الوجه. يلمع أعلى الوجنتين ويظهر ظل صغير تحت الأنف.`,
  },
  back: {
    name: 'إضاءة خلفية لإظهار الهيئة', english: 'Back Light', slide: 7,
    setup: 'تُضاء الخلفية ويظل الوجه بلا إضاءة أمامية قوية، فيظهر الجسم كهيئة داكنة.',
    description: source => `وسط الضوء${source ? ` القادم من ${source}` : ' الآتي من الخلف'} تظهر هيئة داكنة بلا ملامح واضحة.`,
  },
};

export const intentions = {
  conflict: { name: 'غموض أو صراع داخلي', technique: 'split' },
  gravity: { name: 'ثقل الاعتراف أو التردد', technique: 'rembrandt' },
  intimacy: { name: 'انفتاح أو لحظة اطمئنان', technique: 'highKey' },
  reveal: { name: 'ظهور شخصية من العتمة', technique: 'rim' },
  portrait: { name: 'إبراز ملامح الشخصية', technique: 'butterfly' },
  silhouette: { name: 'إخفاء هوية الشخصية', technique: 'back' },
};

export function lightingProposal(intention, technique, source = '') {
  const suggested = intentions[intention].technique;
  const selected = techniques[technique || suggested];
  const lightSource = source.replace(/\s+/gu, ' ').trim().replace(/[.!؟،؛:…]+$/u, '').trimEnd();
  return { suggested, description: selected.description(lightSource), setup: selected.setup, slide: selected.slide };
}

function createDialog(studio, onClose) {
  const document = studio.ownerDocument;
  const { Option, navigator } = document.defaultView;
  const dialog = document.createElement('dialog');
  dialog.className = 'screenplay-lighting-dialog';
  dialog.dir = 'rtl';
  dialog.setAttribute('aria-labelledby', 'screenplay-lighting-title');
  dialog.innerHTML = `
    <header>
      <h2 id="screenplay-lighting-title">إضاءات السيناريو</h2>
      <button class="button" type="button" data-close>إغلاق</button>
    </header>
    <div class="screenplay-lighting-body">
      <p data-scene hidden></p>
      <div class="screenplay-lighting-fields">
        <label>الأثر الدرامي <select data-intention autofocus></select></label>
        <label>أسلوب الإضاءة <select data-technique></select></label>
        <label>مصدر الضوء في المشهد <input data-source type="text" maxlength="80" placeholder="اختياري، مثل نافذة جانبية"></label>
      </div>
      <section class="screenplay-lighting-setup" aria-label="ملاحظة للتصوير">
        <strong>ملاحظة للتصوير</strong>
        <p data-setup></p>
      </section>
      <label>وصف الإضاءة المقترح <textarea data-description rows="3" readonly></textarea></label>
      <div class="screenplay-lighting-actions">
        <button class="button" type="button" data-copy>نسخ الوصف</button>
        <span role="status" data-status></span>
      </div>
      <a data-reference target="_blank" rel="noopener noreferrer"></a>
    </div>`;

  const intention = dialog.querySelector('[data-intention]');
  const technique = dialog.querySelector('[data-technique]');
  const source = dialog.querySelector('[data-source]');
  const setup = dialog.querySelector('[data-setup]');
  const description = dialog.querySelector('[data-description]');
  const status = dialog.querySelector('[data-status]');
  const scene = dialog.querySelector('[data-scene]');
  const sceneHeading = studio.querySelector('.editor-scene-heading');
  const sceneNumber = sceneHeading?.querySelector('.script-scene-metadata span')?.textContent.trim();
  const sceneName = sceneHeading?.querySelector('.scene-title')?.value.trim() ||
    sceneHeading?.querySelector('h2')?.textContent.trim();
  const sceneLabel = [sceneNumber, sceneName].filter(Boolean).join(' · ');
  if (sceneLabel) {
    scene.textContent = sceneLabel;
    scene.hidden = false;
  }

  for (const [id, item] of Object.entries(intentions)) {
    intention.add(new Option(item.name, id));
  }
  technique.add(new Option('', ''));
  for (const [id, item] of Object.entries(techniques)) {
    technique.add(new Option(`${item.name} · ${item.english}`, id));
  }
  const sourceLink = dialog.querySelector('[data-reference]');

  function render() {
    const result = lightingProposal(intention.value, technique.value, source.value);
    technique.options[0].textContent = `اقتراح المسار · ${techniques[result.suggested].english}`;
    setup.textContent = result.setup;
    description.value = result.description;
    sourceLink.href = reference + result.slide;
    sourceLink.textContent = `منشور علاء مجدي · الشريحة ${arabicNumber.format(result.slide)}`;
    status.textContent = '';
  }
  intention.addEventListener('change', () => {
    technique.value = '';
    render();
  });
  technique.addEventListener('change', render);
  source.addEventListener('input', render);
  dialog.querySelector('[data-copy]').addEventListener('click', async () => {
    const text = description.value;
    try {
      await navigator.clipboard.writeText(text);
      if (description.value === text) status.textContent = 'تم نسخ الوصف.';
    } catch {
      description.focus();
      description.select();
      status.textContent = 'تم تحديد الوصف. يمكنك نسخه مباشرة.';
    }
  });
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    dialog.remove();
    onClose();
  }, { once: true });
  render();
  return dialog;
}

export function mountLightingRoute(doc = document) {
  const root = doc.getElementById('root');
  if (!root) return;
  let openDialog;
  let activeStudio;

  function sync() {
    if (openDialog?.open && !activeStudio.isConnected) openDialog.close();

    const studio = root.querySelector('.studio[data-script-kind]:not(.book-studio)');
    const actions = studio?.querySelector('.topbar .top-actions');
    if (!actions || actions.querySelector('[data-screenplay-lighting]')) return;

    const button = doc.createElement('button');
    button.type = 'button';
    button.className = 'button';
    button.dataset.screenplayLighting = '';
    button.dataset.commandGroup = 'write';
    button.textContent = title;
    button.setAttribute('aria-haspopup', 'dialog');
    button.addEventListener('click', () => queueMicrotask(() => {
      if (!button.isConnected || openDialog) return;
      activeStudio = studio;
      openDialog = createDialog(studio, () => {
        openDialog = undefined;
        activeStudio = undefined;
        if (!button.isConnected) return;
        const drawerToggle = actions.id && [...doc.querySelectorAll('.studio-command-toggle')]
          .find(toggle => toggle.getAttribute('aria-controls') === actions.id);
        (drawerToggle || button).focus({ preventScroll: true });
      });
      doc.body.append(openDialog);
      openDialog.showModal();
    }));
    actions.append(button);
  }

  new doc.defaultView.MutationObserver(sync).observe(root, { childList: true, subtree: true });
  sync();
}

if (typeof document !== 'undefined') mountLightingRoute();
