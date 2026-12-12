// Sloth Web Extensions — unit tests for SlothUtils
// Tests pure utility functions with no DOM dependencies.

var SlothUtils = require('../js/ext-utils.js');

describe('SlothUtils.parseMeta', function () {
  it('returns empty object for text with no metadata', function () {
    expect(SlothUtils.parseMeta('console.log("hello");')).toEqual({});
  });

  it('parses single @name tag', function () {
    var result = SlothUtils.parseMeta('@name My Extension');
    expect(result).toEqual({ name: 'My Extension' });
  });

  it('parses multiple metadata tags', function () {
    var text = '@name My Extension\n@version 2.0\n@description Does things';
    var result = SlothUtils.parseMeta(text);
    expect(result.name).toBe('My Extension');
    expect(result.version).toBe('2.0');
    expect(result.description).toBe('Does things');
  });

  it('ignores lines without @ prefix', function () {
    var text = '// This is a comment\n@name Test\nvar x = 1;';
    var result = SlothUtils.parseMeta(text);
    expect(result).toEqual({ name: 'Test' });
  });
});

describe('SlothUtils.buildCardHtml', function () {
  it('builds card HTML with defaults', function () {
    var html = SlothUtils.buildCardHtml(
      {},
      { name: 'test.js', size: 2048, sha: 'abc', git_url: null }
    );
    expect(html).toContain('v1');
    expect(html).toContain('test');
    expect(html).toContain('2.0 KB');
    expect(html).toContain('Download');
    expect(html).toContain('Copy Link');
  });

  it('uses metadata values when provided', function () {
    var html = SlothUtils.buildCardHtml(
      { name: 'Custom', version: '3.0', description: 'A custom extension' },
      { name: 'custom.js', size: 1024, sha: 'def', git_url: null }
    );
    expect(html).toContain('3.0');
    expect(html).toContain('Custom');
    expect(html).toContain('A custom extension');
  });
});

describe('SlothUtils.filterItems', function () {
  it('shows matching items and hides non-matching', function () {
    var items = [
      {
        el: { dataset: { name: 'alpha' }, style: {} },
        file: { name: 'alpha.js' }
      },
      {
        el: { dataset: { name: 'beta' }, style: {} },
        file: { name: 'beta.js' }
      }
    ];
    SlothUtils.filterItems(items, 'al');
    expect(items[0].el.style.display).toBe('block');
    expect(items[1].el.style.display).toBe('none');
  });

  it('shows all items for empty query', function () {
    var items = [
      { el: { dataset: { name: 'alpha' }, style: {} }, file: {} },
      { el: { dataset: { name: 'beta' }, style: {} }, file: {} }
    ];
    SlothUtils.filterItems(items, '');
    expect(items[0].el.style.display).toBe('block');
    expect(items[1].el.style.display).toBe('block');
  });
});
