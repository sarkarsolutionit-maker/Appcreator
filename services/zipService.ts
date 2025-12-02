import JSZip from 'https://esm.sh/jszip';
import { saveAs } from 'https://esm.sh/file-saver';
import { Project } from '../types';

export const ZipService = {
  async exportProject(project: Project) {
    const zip = new JSZip();
    
    // Add main HTML file
    zip.file("index.html", project.html);

    // Add assets
    // We create folders for organization if there are many, but flat structure is often easier for simple usage.
    // Let's create an 'assets' folder if there are files.
    if (project.files.length > 0) {
      const assets = zip.folder("assets");
      const firebase = zip.folder("firebase-sdk");
      const admob = zip.folder("admob-files");

      project.files.forEach(file => {
        if (file.type === 'firebase' && firebase) {
            firebase.file(file.name, file.content);
        } else if (file.type === 'admob' && admob) {
            admob.file(file.name, file.content);
        } else if (assets) {
            assets.file(file.name, file.content);
        }
      });
    }

    // Generate readme
    zip.file("README.txt", `Project: ${project.name}\nExported from CodeFortress HTML.\n\nStructure:\n- index.html: Main entry file\n- firebase-sdk/: Firebase configuration files\n- admob-files/: AdMob configuration files`);

    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, `${project.name.replace(/\s+/g, '_')}_export.zip`);
  }
};