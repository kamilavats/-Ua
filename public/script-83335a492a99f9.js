
  if (location.protocol === 'http:' || location.protocol === 'https:') {
    const frame = document.querySelector('[data-youtube]');
    frame.replaceChildren(document.getElementById('embroidery-video-template').content.cloneNode(true));
  }
