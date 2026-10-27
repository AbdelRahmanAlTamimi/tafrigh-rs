# Dropzone

A dashed gold box that takes a file by click or drop.

An invisible `<input type="file">` covers the whole box, so click, drop and keyboard all reach it. The consumer provides `title`, `hint` (the limits), `noFile` (shown before a choice), `fileName` (once chosen, shown as a pill), `accept`, `multiple`, `directory` (pick a folder), `invalid`, `disabled` and `onFiles(files)`.

- Do: state the accepted types and limits in `hint` before the person picks.
- Do: validate in the browser as well as the server and show the message in `noFile` with `invalid`, plus an inline error beneath.
- Don't: hide the native input with `display: none`; the focus ring on the box needs it.
