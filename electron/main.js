const { app, BrowserWindow } = require("electron");
const path = require("path");
require("../backend/server");

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 1000,

    minWidth: 1200,
    minHeight: 1000,

    maxWidth: 1200,
    maxHeight: 1000,

    resizable: false,

    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
    },
  });

  win.loadFile(path.join(__dirname, "../render/index.html"));
  win.setMenu(null);
}

app.whenReady().then(() => {
  createWindow();
});
