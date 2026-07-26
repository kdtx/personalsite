// Tiny zero-dependency markdown -> HTML renderer + blog post loader.
//
// Supports: # / ## / ### headings, **bold**, *italic*, `inline code`,
// ``` code blocks ```, [text](url) links, > blockquotes, - / * unordered
// lists, 1. ordered lists, and paragraphs. That's enough for a simple
// personal blog without pulling in an external library.
//
// All blog metadata (title / date / excerpt / which .md file it maps to)
// lives in thoughts/posts.json. The .md files themselves are pure content —
// see thoughts/content/*.md for examples, and README.md at the project
// root for how to add a new post.

window.OddKD = (function () {

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function renderInline(text) {
    var html = escapeHtml(text);
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>');
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
    return html;
  }

  function renderMarkdown(src) {
    var lines = src.replace(/\r\n/g, '\n').split('\n');
    var html = [];
    var i = 0;
    var paragraph = [];
    var listBuffer = [];
    var listType = null;

    function flushParagraph() {
      if (paragraph.length) {
        html.push('<p>' + renderInline(paragraph.join(' ')) + '</p>');
        paragraph = [];
      }
    }

    function flushList() {
      if (listBuffer.length) {
        var tag = listType === 'ol' ? 'ol' : 'ul';
        html.push('<' + tag + '>' + listBuffer.map(function (item) {
          return '<li>' + renderInline(item) + '</li>';
        }).join('') + '</' + tag + '>');
        listBuffer = [];
        listType = null;
      }
    }

    while (i < lines.length) {
      var line = lines[i];

      if (/^```/.test(line)) {
        flushParagraph();
        flushList();
        var code = [];
        i++;
        while (i < lines.length && !/^```/.test(lines[i])) {
          code.push(lines[i]);
          i++;
        }
        html.push('<pre><code>' + escapeHtml(code.join('\n')) + '</code></pre>');
        i++;
        continue;
      }

      var headingMatch = line.match(/^(#{1,3})\s+(.*)$/);
      if (headingMatch) {
        flushParagraph();
        flushList();
        var level = headingMatch[1].length;
        html.push('<h' + level + '>' + renderInline(headingMatch[2]) + '</h' + level + '>');
        i++;
        continue;
      }

      var quoteMatch = line.match(/^>\s?(.*)$/);
      if (quoteMatch) {
        flushParagraph();
        flushList();
        html.push('<blockquote>' + renderInline(quoteMatch[1]) + '</blockquote>');
        i++;
        continue;
      }

      var ulMatch = line.match(/^[-*]\s+(.*)$/);
      var olMatch = line.match(/^\d+\.\s+(.*)$/);
      if (ulMatch || olMatch) {
        flushParagraph();
        var type = ulMatch ? 'ul' : 'ol';
        if (listType && listType !== type) flushList();
        listType = type;
        listBuffer.push(ulMatch ? ulMatch[1] : olMatch[1]);
        i++;
        continue;
      }

      if (line.trim() === '') {
        flushParagraph();
        flushList();
        i++;
        continue;
      }

      paragraph.push(line.trim());
      i++;
    }

    flushParagraph();
    flushList();
    return html.join('\n');
  }

  function formatDate(iso) {
    var d = new Date(iso + 'T00:00:00');
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function fetchManifest() {
    return fetch('/thoughts/posts.json')
      .then(function (res) { return res.json(); })
      .then(function (data) {
        var posts = (data.posts || []).slice();
        posts.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
        return posts;
      });
  }

  // Renders the full list on thoughts.html
  function renderThoughtsList(containerId) {
    var container = document.getElementById(containerId);
    if (!container) return;
    fetchManifest().then(function (posts) {
      if (posts.length === 0) {
        container.innerHTML = '<p>No posts yet — check back soon.</p>';
        return;
      }
      container.innerHTML = posts.map(function (post) {
        return (
          '<li>' +
            '<span class="post-title"><a href="' + post.slug + '.html">' + escapeHtml(post.title) + '</a></span>' +
            '<span class="post-date">' + formatDate(post.date) + '</span>' +
            (post.excerpt ? '<p class="post-excerpt">' + escapeHtml(post.excerpt) + '</p>' : '') +
          '</li>'
        );
      }).join('');
    });
  }

  // Renders the N most recent posts as simple links, used on index.html
  function renderRecentPosts(containerId, limit) {
    var container = document.getElementById(containerId);
    if (!container) return;
    fetchManifest().then(function (posts) {
      var recent = posts.slice(0, limit || 3);
      if (recent.length === 0) {
        container.innerHTML = '<p>No posts yet.</p>';
        return;
      }
      container.innerHTML = recent.map(function (post) {
        return (
          '<li>' +
            '<a href="thoughts/' + post.slug + '.html">' + escapeHtml(post.title) + '</a>' +
            '<span class="post-date">' + formatDate(post.date) + '</span>' +
          '</li>'
        );
      }).join('');
    });
  }

  // Renders a single post page. `slug` comes from a data attribute set
  // in each thoughts/<slug>.html file.
  function renderPost(slug) {
    var titleEl = document.getElementById('post-title');
    var metaEl = document.getElementById('post-meta');
    var bodyEl = document.getElementById('post-body');
    if (!bodyEl) return;

    fetchManifest().then(function (posts) {
      var post = posts.filter(function (p) { return p.slug === slug; })[0];
      if (!post) {
        bodyEl.innerHTML = '<p>Post not found.</p>';
        return;
      }
      if (titleEl) titleEl.textContent = post.title;
      if (metaEl) metaEl.textContent = formatDate(post.date);
      document.title = post.title + ' · odd/kd';

      fetch(post.file)
        .then(function (res) { return res.text(); })
        .then(function (md) {
          bodyEl.innerHTML = renderMarkdown(md);
        });
    });
  }

  return {
    renderMarkdown: renderMarkdown,
    renderThoughtsList: renderThoughtsList,
    renderRecentPosts: renderRecentPosts,
    renderPost: renderPost
  };
})();
