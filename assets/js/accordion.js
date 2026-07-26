// Simple expandable/collapsible paragraphs for the readme page.
// Each .accordion-item toggles data-open on its trigger click.
document.addEventListener('DOMContentLoaded', function () {
  var items = document.querySelectorAll('.accordion-item');

  items.forEach(function (item) {
    var trigger = item.querySelector('.accordion-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', function () {
      var isOpen = item.getAttribute('data-open') === 'true';
      item.setAttribute('data-open', isOpen ? 'false' : 'true');
      trigger.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
    });
  });
});
