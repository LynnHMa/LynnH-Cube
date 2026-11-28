import { getCurrentIdentity, subscribeIdentity, type IdentityId } from '../motion/identity';
import { withBase } from '../utils/paths';

function esc(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

interface NotFoundCopy {
  tag: string;
  title: string;
  desc: string;
  code: string;
}

const NOT_FOUND_COPY: Record<IdentityId, NotFoundCopy> = {
  LynnHMa: {
    tag: 'ERR // 404',
    title: '没有找到相关内容',
    desc: '累了吗？睡一觉，或者出去散散步？',
    code: 'throw new RouteNotFoundException(path);',
  },
  LynnH: {
    tag: 'NOT FOUND // 404',
    title: '未观测',
    desc: '我的稿纸没有登记这个内容。',
    code: 'assert(route != null); // failed',
  },
  NurlMe: {
    tag: 'GAME NOT FOUND // 404',
    title: '没有找到这款游戏',
    desc: '我还没有制作这款游戏，敬请期待吧。',
    code: 'STATUS: 404_NO_GAME',
  },
  CunMin18: {
    tag: 'CHUNK UNLOADED // 404',
    title: '前方区块未加载',
    desc: '这里连个村庄的房子都没有，先坐下吃一块小麦面包？ <D',
    code: '[WARN] Missing chunk at target path',
  },
};

export function mountNotFoundView(container: HTMLElement, missingPath: string): () => void {
  const displayPath = missingPath.startsWith('/') ? missingPath : `/${missingPath}`;

  const render = (id: IdentityId) => {
    const copy = NOT_FOUND_COPY[id];
    container.innerHTML = `
      <section class="nf-shell" data-nf-persona="${id.toLowerCase()}">
        <article class="nf-card">
          <div class="nf-topbar">
            <span class="nf-tag">${esc(copy.tag)}</span>
            <span class="nf-path" title="${esc(displayPath)}">PATH // ${esc(displayPath)}</span>
          </div>

          <div class="nf-body">
            <div class="nf-num" aria-hidden="true">404</div>
            <h1 class="nf-title">${esc(copy.title)}</h1>
            <p class="nf-desc">${esc(copy.desc)}</p>
            <pre class="nf-code"><code>${esc(copy.code)}</code></pre>

            <div class="nf-actions">
              <a class="nf-btn is-primary" href="${withBase('/me')}" data-link>← 返回主页</a>
              <a class="nf-btn" href="${withBase('/me/experiments')}" data-link>前往档案室</a>
            </div>
          </div>
        </article>
      </section>
    `;
  };

  const sync = (id: IdentityId) => {
    document.body.dataset.mePersona = id.toLowerCase();
    render(id);
  };

  sync(getCurrentIdentity());
  return subscribeIdentity((s) => sync(s.current));
}
