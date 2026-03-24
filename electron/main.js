const { app, BrowserWindow } = require("electron");
const path = require("path");
require("../backend/server");

function createWindow() {
  const win = new BrowserWindow({
    icon: path.join(__dirname, "../assets/icon.png"),
    width: 2000,
    height: 1600,

    minWidth: 1600,
    minHeight: 1400,

    resizable: true,
    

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
