/** CSci-4611 Text Rain Assignment Support Code
 * Assignment concept by Daniel Keefe, 2014+
 * GopherGfx implementation, Daniel Keefe, 2023
 * Inspired by Camille Utterbeck's "Text Rain" installation, 2000+
 * Copyright Regents of the University of Minnesota
 * Please do not distribute beyond the CSci-4611 course
 */

import * as gfx from 'gophergfx'
import { GUI, GUIController } from 'dat.gui'
import { VideoSourceManager } from './VideoSourceManager';
import { ImageUtils } from './ImageUtils';

export class RainingApp extends gfx.GfxApp
{   
    // --- constants ---
    private readonly FALLBACK_VIDEO = './TextRainInput.m4v';
    private readonly OPEN_SETTINGS_LABEL_TEXT = '▼ Open Settings';
    private readonly CLOSE_SETTINGS_LABEL_TEXT = '▲ Close Settings';


    // --- GUI related member vars ---
    // the gui object created using the dat.gui library.
    private gui: GUI;
    // the gui controllers defined in the constructor are tied to these member variables, so these
    // variables will update automatically whenever the checkboxes, sliders, etc. in the gui are changed.
    private _debugging: boolean;
    private _threshold: number;
    // the video source is also controlled by the GUI, but the logic is a bit more complex as we
    // do not know the names of the video devices until we are given permission to access them.  so,
    // we save a reference to the GUIController and option list in addition to the currentVideoDevice
    // variable that gets updated when the user changes the device via the gui.
    private videoSourceDropDown: GUIController;
    

    // --- Graphics related member vars ---
    private videoSourceManager: VideoSourceManager;
    private displayImage: ImageData | null;
    private obstacleImage: ImageData | null;
    private backgroundRect: gfx.Mesh2 | null;
    private text: string = "You can stand under my umbrella"
    private textIndex = 0;
    private frameCounter = 0;
    private rainDrops = new Array<gfx.Node2>();
    // Need to loop through the raindrops in update() 
    // Every time we have a raindrop, we need to update the location
    // Start with physics of the raindrop falling first in general 
    // When finished with general physics, then work on threshold.
    // When it's below threshold, the raindrop has to move up
    // If the raindrop falls off the screen, remove it from the array/don't create new raindrop, just reset the location of raindrop
    // to the top of the screen again. 
    // 




    // --- Getters and setters ---
    // any variables that can be changed from outside the class, including by the GUI, need to either be
    // declared public rather than private (this is usually faster to code and generally ok for small
    // projects) OR have getters & setters defined as below (this is generally better / safer practice).
    // since the variables cannot have exactly the same name as the getter and setter, we prepend an
    // underscore to the name of the underlying member variable.
    // learn more: https://www.typescripttutorial.net/typescript-tutorial/typescript-getters-setters/
    public get debugging() 
    {
        return this._debugging;
    }

    public set debugging(value: boolean) 
    {
        this._debugging = value;
    }

    public get threshold() 
    {
        return this._threshold;
    }

    public set threshold(value: number) 
    {
        this._threshold = value;
    }


    // --- Constructor ---
    // note: typescript requires that we initialize all member variables in the constructor.
    constructor()
    {
        // initialize the base class gfx.GfxApp
        super();

        // this writes directly to some variables within the dat.gui library. the library does not
        // provide a nicer way to customize the text for the buttons used to open/close the gui.
        GUI.TEXT_CLOSED = this.CLOSE_SETTINGS_LABEL_TEXT;
        GUI.TEXT_OPEN = this.OPEN_SETTINGS_LABEL_TEXT;

        // initialize all member variables
        this._debugging = false;
        this._threshold = 0.5;
        this.backgroundRect = null;
        this.displayImage = null;
        this.obstacleImage = null;
        this.videoSourceManager = new VideoSourceManager(this.FALLBACK_VIDEO,
            // video sources are loaded asynchronously, and this little callback function
            // is called when the loading finishes to update the choices in the GUI dropdown
            (newSourceDictionary: { [key: string]: string }) => {
                this.videoSourceDropDown.options(newSourceDictionary);
            });

        // initialize the gui and add various controls
        this.gui = new GUI({width: 300, closed: false});

        // create a dropdown list to select the video source; initially the only option is the
        // fallback video, more options are added when the VideoSourceManager is done loading
        const videoDeviceOptions: {[key: string]: string} = {};
        videoDeviceOptions[this.FALLBACK_VIDEO] = this.FALLBACK_VIDEO;
        this.videoSourceDropDown = this.gui.add(this.videoSourceManager, 'currentVideoSourceId', videoDeviceOptions);

        // this creates a checkbox for the debugging member variable
        const debuggingCheckbox = this.gui.add(this, 'debugging');

        // this creates a slider to set the value of the threshold member variable
        const thresholdSlider = this.gui.add(this, 'threshold', 0, 1);

        // This is a good place to initialize any variables you need to create as part of your solution.


    }


    // --- Initialize the Graphics Scene ---
    createScene(): void 
    {
        // This parameter zooms in on the scene to fit within the window.
        // Other options include FIT or STRETCH.
        this.renderer.viewport = gfx.Viewport.CROP;

        // To see each frame of the video, we need to apply it as a meterial to some geometry.
        // So, we'll create a big rectangle that fills the entire screen (width = 2, height = 2).
        this.backgroundRect = gfx.Geometry2Factory.createRect(2, 2);
        // add the backgroundRect to the root of the scene graph
        this.scene.add(this.backgroundRect);
    }


    // The update routine is called once each frame by the main graphics loop.
    update(deltaTime: number): void 
    {
        const sourceImage = this.videoSourceManager.currentVideoSource.getImageData();
        if (sourceImage instanceof ImageData) {
            const width = sourceImage.width;
            const height = sourceImage.height;
            this.displayImage = ImageUtils.createOrResizeIfNeeded(this.displayImage, width, height);
            this.obstacleImage = ImageUtils.createOrResizeIfNeeded(this.obstacleImage, width, height);
            if (this.displayImage instanceof ImageData && this.obstacleImage instanceof ImageData) {
                
                // Inside this IF statement, we know that sourceImage, this.displayImage, and 
                // this.obstacleImage are all defined and all have the same width and height.
                // The pixels in sourceImage will contain the latest picture from the webcam or 
                // video file, and our job is to update the pixels in this.displayImage and
                // this.obstacleImage based on the new source data.

                // IMPORTANT: Treat sourceImage as READ ONLY.  You should access color data from
                // sourceImage to copy it over to this.displayImage and/or this.obstacleImage and/or
                // any temporary images you may wish to create.  this.displayImage is drawn on the
                // screen by default, and this.obstacleImage is drawn with the "Debug Mode" checkbox
                // is checked.

                
                // You will want to replace these examples with your own code, but here are two
                // examples to help you get started.

                // this.displayImage is the image displayed on the screen by default.  You will need
                // to set its pixels to a grayscale and mirrored version of the sourceImage as part of
                // your assignment.  This line just copies the pixels from sourceImage to this.displayImage
                // so this should display the exact pixels coming from the webcam or video file.

                // Grayscale conversion
                for (let i = 0; i < sourceImage.data.length; i += 4) {
                    // Grayscale conversion formula
                    const gray = (sourceImage.data[i + 0] + sourceImage.data[i + 1] + sourceImage.data[i + 2])/3;

                    // Convert all RGB values to gray
                    this.displayImage.data[i + 0] = gray;
                    this.displayImage.data[i + 1] = gray;
                    this.displayImage.data[i + 2] = gray;

                    // Keep opacity maxed out
                    this.displayImage.data[i + 3] = 255;
                }

                // Loop for mirroring the camera 
                // First for loop determines each row. 
                // Second for loop determines each column,
                // But we only do half the column since we are swapping indexes
                for (let i = 0; i < height; i++) {
                    for (let j = 0; j < width/2; j++) {
                        // Determines left pixel index and goes by 4 because of how the Image array is structured 
                        const leftPixel = (i * width + j) * 4;

                        // Finds the mirroring column to the current column index
                        const destCol = width - 1 - j; 

                        // Determines the right pixel index, and multiplies it by 4 because of how Image array is structured 
                        const rightPixel = (i * width + destCol) * 4;
                        
                        // Loop to swap the left and right indexes
                        for (let k = 0; k < 4; k++) { 
                            const temp = this.displayImage.data[leftPixel + k];
                            this.displayImage.data[leftPixel + k] = this.displayImage.data[rightPixel + k];
                            this.displayImage.data[rightPixel + k] = temp;
                        }
                    }
                }
    

                
                
                // this.obstacleImage is the image you should use to prevent the rain from falling through
                // dark pixels.  You will need to set its pixels to a thresholded version of the displayImage.
                // To help with debugging your code, the app will display this.obstacleImage instead of
                // this.displayImage when you check the Debug Mode checkbox.  This example, sets each pixel
                // of the obstacleImage to the color red.
                for (let i = 0; i < this.obstacleImage.data.length; i += 4) {
                    // Just grab the value of red since r,g,b are all the same value from the grayscale loop
                    const grayValue = this.displayImage.data[i];

                    // If the current grayvalue of displayImage is less than the threshold, turn 
                    // that pixel to a black pixel on obstacleImage
                    if (grayValue < this.threshold * 255) {
                        this.obstacleImage.data[i + 0] = 0; 
                        this.obstacleImage.data[i + 1] = 0;  
                        this.obstacleImage.data[i + 2] = 0;  
                        this.obstacleImage.data[i + 3] = 255; 
                    } else {
                    // Otherwise turn the pixel white if it's higher than threshold
                        this.obstacleImage.data[i + 0] = 255; 
                        this.obstacleImage.data[i + 1] = 255; 
                        this.obstacleImage.data[i + 2] = 255; 
                        this.obstacleImage.data[i + 3] = 255; // alpha = 255 (opaque)
                    }
                }

                this.frameCounter++;

                // Spawn raindrops, depends on frames to prevent overspawning of raindrops
                if (this.frameCounter % 30 === 0) {   // every 30 frames (~0.5s at 60fps)
                    // Get character from string using the index
                    const char = this.text[this.textIndex];

                    // Move to next character index logic
                    this.textIndex++;
                    if (this.textIndex >= this.text.length) {
                        this.textIndex = 0;
                    }

                    // Create a text using that character
                    const textMesh = gfx.Geometry2Factory.createRect(0.08, 0.08);
                    const textTexture = new gfx.Text(char, 64, 64, '48px monospace', gfx.Color.WHITE);
                    textMesh.material.texture = textTexture;
                    textMesh.material.color = gfx.Color.BLUE;

                    // Starting position of character
                    textMesh.position.x = (Math.random() - 0.5) * 1.6;
                    textMesh.position.y = 1.0;

                    // Add the character into the scene
                    this.scene.add(textMesh);
                    this.rainDrops.push(textMesh);
                }

                // Calculate how raindrops will move and how they will get removed from the screen
                // For loop used to go through the rainDrop array 
                for (let i = this.rainDrops.length - 1; i >= 0; i--) {
                    // Essentially "pop" a raindrop from the array
                    const drop = this.rainDrops[i];

                    // Let raindrop fall from screen
                    const newY = drop.position.y - 0.003;

                    // If statement used to detect if raindrop has hit an obstacle
                    // (anything that is below the threshold)
                    let hitObstacle = false;
                    if (this.obstacleImage) {
                        const col = this.sceneXtoImageColumn(drop.position.x, this.obstacleImage.width);
                        const row = this.sceneYtoImageRow(newY, this.obstacleImage.height);

                        // Find index of pixel within the Image array
                        const pixelIndex = (row * this.obstacleImage.width + col) * 4;
                        
                        // Get grayValue from the color indexes
                        const grayValue = this.obstacleImage.data[pixelIndex];

                        // Boolean statement that turns true if grayValue is less than the threshold
                        hitObstacle = grayValue < this.threshold * 255; 
                    }
                    
                    // If hitObstacle is true, increase the y
                    if (hitObstacle) {
                        drop.position.y += 0.01;
                    } else {
                    // Otherwise, rainDrop will continue to fall
                        drop.position.y = newY;
                    }

                    // Once rainDrop falls off the screen, remove it from the screen and the array
                    if (drop.position.y < -1.1) {
                        drop.remove();
                        this.rainDrops.splice(i, 1);
                    }
                }


                
                // If not debugging, sets the texture for the background rect to this.displayImage.
                // If debugging, sets the texture for the background rect to this.obstacleImage.
                this.updateBackgroundRectTexture();

            }    
        }
    }


    /**
     * The following routines help with converting back and forth between GopherGfx
     * 2D coordinates (x,y) and Image coordinates (col, row).  We will be stretching
     * an image to fill the entire GopherGfx 2D canvas.  Given a 2D location on the
     * screen, we need to know what (col, row) it maps to in the image so we can look
     * up the color at that location. Similarly, given a pixel in the image, we may
     * need to know what position it would occupy on the screen in GopherGfx's 2D
     * coordinates.  A conversion is needed because the origin and range of the 
     * different coordinate systems are not the same:
     * 
     * The GopherGfx 2D Scene/Screen Coordinates range from -1 to +1 in X and Y:
     *  (-1, 1) +----------+ 
     *          |          |
     *          |          |
     *          +----------+ (1, -1)
     *
     * Image Coordinates range from 0 to imageWidth-1 and imageHeight-1
     *   (0,0) +----------+ 
     *         |          |
     *         |          |
     *         +----------+ (imageWidth-1, imageHeight-1)
     */


    /** Convert the x value of a location in 2D scene coordinates to the nearest column number 
     * of an image stretched across the screen. */
    sceneXtoImageColumn(x: number, imageWidth: number): number {
        const normalizedX = (x + 1.0) / 2.0; 
        const col = Math.round(normalizedX * (imageWidth - 1));
        
        return Math.max(0, Math.min(imageWidth - 1, col));
    }

    /** Convert the y value of a location in 2D scene coordinates to the nearest row number 
     * of an image stretched across the screen. */
    sceneYtoImageRow(y: number, imageHeight: number): number {
        const normalizedY = (1.0 - y) / 2.0; 
        const row = Math.round(normalizedY * (imageHeight - 1));
        return Math.max(0, Math.min(imageHeight - 1, row));
    }

    /** Convert the column number of a pixel in an image stretched across the screen to the
     * x value of a location in 2D scene coordinates. */
    imageColumnToSceneX(col: number, imageWidth: number): number {
        const normalizedCol = col / (imageWidth - 1);
        return (normalizedCol * 2.0) - 1.0;
    }

    /** Convert the row number of a pixel in an image stretched across the screen to the
     * y value of a location in 2D scene coordinates. */
    imageRowToSceneY(row: number, imageHeight: number): number {
        const normalizedRow = row / (imageHeight - 1);
        return 1.0 - (normalizedRow * 2.0);
    }


    /** Helper routine to set the background rect's texture to be either the displayImage
     * the obstacleImage depending on whether we are in debugging mode or not. */
    updateBackgroundRectTexture(): void {
        if (this.backgroundRect instanceof gfx.Mesh2) {
            const imageToDraw = this.debugging ? this.obstacleImage : this.displayImage;
            if (imageToDraw instanceof ImageData) {
                if (this.backgroundRect.material.texture == null || 
                    this.backgroundRect.material.texture.width != imageToDraw.width || 
                    this.backgroundRect.material.texture.height != imageToDraw.height) 
                {
                    // need to create a new texture
                    this.backgroundRect.material.texture = new gfx.Texture(imageToDraw);
                } else {
                    // appropriate texture already exists, just update its pixel array
                    this.backgroundRect.material.texture.setFullImageData(imageToDraw);
                }
            }
        }
    }
}
