//wooo! success!
//to-do: create an actual usable editor that uses the Map2D class
//       consider using localStorage to temporarily save states (probably not)
//       figure out why onbeforeunload is not behaving, specifically for Vivaldi
//       consider calculating width from a given grid instead of saving it within the grid
//       consider the ability of ignoring "stored metadata" for the file reader
//       consider implementing further optimizations, perhaps a self-regulating independent draw interval
//       changing or editing colors of different conditions as a user option
//       unnecessary, but perhaps a zoom bar at the bottom left, before the generations counter
//       able to set one's keybinds to different things (should be implemented along with the editor, as currently it's unnecessary)
//       a better CSS styling to this, as currently it's quite bland (perhaps add image icons)
//       some kind of "credits menu" with the link to the website with the wireworld computer and stuff
//       organize, tidy up the code, and add some good comments, as currently it's a mess
//       consider using localStorage to save a majority of the settings

let canvas = document.getElementById("canvas");
let ctx = canvas.getContext("2d");
let generations_span = document.getElementById("generations");
let interval_time_display_span = document.getElementById("interval_time_display");
let interval_time_input = document.getElementById("interval_time");
let stepSize_input = document.getElementById("stepSize");

let colors = [[0, 0, 0, 255], [255, 165, 0, 255], [0, 0, 255, 255], [173, 216, 230, 255]];
var wireworld = new Wireworld_Automaton(colors, computer);
let interval;
computer = null;

let g = 0;
let stepSize = 1;
stepSize_input.value = stepSize;
function step(){
    let by = stepSize || 1;
    for (let i = 0; i < by; i++) wireworld.iterate();
    wireworld.draw(ctx);
    
    g += by;
    generations_span.innerText = g;
}

function updateCanvas(){
    canvas.width = wireworld.compressedMap.w;
    canvas.height = wireworld.compressedMap.h;
    wireworld.draw(ctx);
}
window.addEventListener("resize", updateCanvas);
updateCanvas();

//handles key bindings
window.addEventListener("keydown", function(event){
    console.log(event.key);
    if (event.key == keyBinds.Step){
        wireworld.iterate();
        wireworld.draw(ctx);
        g++;
        generations_span.innerText = g;
    }else if (event.key == keyBinds["Play/Pause"]){
        togglePlay();
    }
});

let activeTool = "grab";

//to-do: consider making a class for draggable elements, with optional "hitbox"
//makes canvas draggable
let interaction_div = document.getElementById("interactionWindow");
let drag = {x: 0, y: 0};
let pos = {x: 0, y: 0};
let originPos = {x: 0, y: 0};
let dragging = false;

let scale = 1;

function startDrag(x, y){
    if (activeTool != "grab") return;
    dragging = true;
    drag.x = x;
    drag.y = y;

    interaction_div.style.cursor = "grabbing";
}

function continueDrag(x, y){
    if (dragging && activeTool == "grab"){
        pos.x += x -drag.x;
        pos.y += y -drag.y;

        drag.x = x;
        drag.y = y;

        transformCanvas();
    }
}

interaction_div.addEventListener("mousedown", function(event){
    startDrag(event.clientX, event.clientY);
});

interaction_div.addEventListener("mousemove", function(event){
    continueDrag(event.clientX, event.clientY);
});

function stopDragging(){
    if (dragging && activeTool == "grab"){
        dragging = false;
        interaction_div.style.cursor = "grab";
    }
    touchDistance = 0;
}

interaction_div.addEventListener("mouseup", stopDragging);
interaction_div.addEventListener("mouseleave", stopDragging);

//handles canvas zooming, mouse position on canvas before = after.
let zoomIntensity = .1;
function zoom(x, y, deltaY){
    let newScale = Math.min(Math.max(scale *Math.exp(zoomIntensity *-deltaY/125), .5), 15);

    pos.x += originPos.x;
    pos.y += originPos.y;

    let mx = x -pos.x;
    let my = y -pos.y;

    originPos.x -= mx/newScale -mx/scale;
    originPos.y -= my/newScale -my/scale;

    pos.x -= originPos.x;
    pos.y -= originPos.y;

    //scales canvas
    scale = newScale;

    transformCanvas();
}

interaction_div.addEventListener("wheel", function(event){
    zoom(event.clientX, event.clientY, event.deltaY);
}, {passive: true});

//handles zooming and moving with touch for mobile
interaction_div.addEventListener("touchstart", function(event){
    if (event.touches.length == 1) startDrag(event.touches[0].clientX, event.touches[0].clientY);
    else stopDragging();
}, {passive: true});

let touchDistance;
interaction_div.addEventListener("touchmove", function(event){
    event.preventDefault();
    if (event.touches.length == 1){//movement
        continueDrag(event.touches[0].clientX, event.touches[0].clientY);
    }else{//zoom
        //gets average of all fingers to get center to zoom upon
        let avgX = 0;
        let avgY = 0;
        for (let i = 0; i < event.touches.length; i++){
            avgX += event.touches[i].clientX;
            avgY += event.touches[i].clientY;
        }
        avgX /= event.touches.length;
        avgY /= event.touches.length;

	//calculates touch distance to figure out "deltaY" (the power of zoom)
	let touch0 = event.touches[0];
	let touch1 = event.touches[1];
	let thisTouchDistance = Math.sqrt((touch1.clientX -touch0.clientX)**2 +(touch1.clientY -touch0.clientY)**2);

        zoom(avgX, avgY, 10 *((touchDistance || thisTouchDistance) -thisTouchDistance));
	touchDistance = thisTouchDistance;
    }
});

interaction_div.addEventListener("touchend", stopDragging);


function transformCanvas(){
    canvas.style.transform = "translate(" +pos.x +"px, " +pos.y +"px) scale(" +scale +")";
    canvas.style.transformOrigin = originPos.x +"px " +originPos.y +"px";
}

//handles interval time changes
interval_time_input.addEventListener("change", function(){
    if (interval != null){
        clearInterval(interval);
        interval = setInterval(step, this.max -this.value);
    }
});

//handles step size changes
stepSize_input.addEventListener("input", function(){
    //clamps value
    let v = parseInt(stepSize_input.value);
    v = Math.min(Math.max(v, stepSize_input.min), v);

    stepSize = v;
    stepSize_input.value = v;
});

//handles user features
function togglePlay(){
    if (interval == null){
        interval = setInterval(step, interval_time_input.max -interval_time_input.value);
    }else{
        clearInterval(interval);
        interval = null;
    }
}

//handles info_div features
let menus = [
    document.getElementById("help_menu"),
    document.getElementById("keyBinds_menu"),
    document.getElementById("localStorage_menu")
];

//gee, I wonder what this does
function turnOffAllMenus(){
    for (let i = 0; i < menus.length; i++){
        menus[i].style.display = "none";
    }
}

function help(){
    turnOffAllMenus();
    document.getElementById("help_menu").style.display = "block";
}

//handles settings_div features
function saveImage(){
    let a = document.createElement("a");
    a.download = "Wireworld.png";
    a.href = canvas.toDataURL("image/png").replace("image/png", "image/octet-stream");
    a.click();
}

function saveCompressedMapText(){
    //pauses and later, if it was on to begin with, replays the simulation.
    let toggled = false;
    if (interval){
        toggled = true;
        togglePlay();
    }

    let a = document.createElement("a");
    let file = new Blob([g +"-" +wireworld.compressedMap.w +"-\n" +wireworld.compressedMap.compressToText()], {type: "text/plain"});
    a.download = "Wireworld.txt";
    a.href = URL.createObjectURL(file);
    a.click();

    if (toggled) togglePlay();
}

function showKeyBinds(){
    turnOffAllMenus();
    document.getElementById("keyBinds_menu").style.display = "block";
}

function localStorageInfo(){
    turnOffAllMenus();
    document.getElementById("localStorage_menu").style.display = "block";
}

function clearLocalStorage(){
    //deletes the stored simulation
    localStorage.simulation = null;
}

//sets key binds table properly
let keys = Object.keys(keyBinds);
for (let i = 0; i < keys.length; i++){
    let tr = document.createElement("tr");

    let name_td = document.createElement("td");
    name_td.innerText = keys[i];
    tr.appendChild(name_td);

    let key_td = document.createElement("td");
    let keyBind_span = document.createElement("span");
    keyBind_span.innerText = keyBinds[keys[i]];
    key_td.appendChild(keyBind_span);
    tr.appendChild(key_td);

    document.getElementById("keyBinds_table").appendChild(tr);
}

//prevents user from leaving so that progress is not removed.
//weirdly, this bit of code is a glitchy mess, as it doesn't appear to work when closing the tab, and only works every other time in other cases....
/*window.addEventListener("beforeunload", function(event){
    event.preventDefault();
    event.returnValue = "";
    return "";
});*/

//loads wireworld from text file
document.getElementById("text_file").addEventListener("change", function(){
    let reader = new FileReader();

    reader.readAsText(this.files[0], "utf+8");

    reader.onload = function(){
        let result = this.result;
        g = parseInt(result.substring(0, result.indexOf("-")));
        let w = parseInt(result.substring(result.indexOf("-") +1, result.lastIndexOf("-")));
        result = result.substring(result.lastIndexOf("-") +1);
        wireworld = new Wireworld_Automaton(colors, result, w);
        wireworld.draw(ctx);
        generations_span.innerText = g;
    }
    this.value = [];
});

function backToEditor(){
    //turn off player menus
    document.getElementById("top_menu_player").style.display = "none";
    document.getElementById("bottom_menu_player").style.display = "none";

    //turn on editor menus
    document.getElementById("top_menu_editor").style.display = "block";
    document.getElementById("bottom_menu_editor").style.display = "block";
}

function backToPlayer(){
    //turn on player menus
    document.getElementById("top_menu_player").style.display = "block";
    document.getElementById("bottom_menu_player").style.display = "block";

    //turn off editor menus
    document.getElementById("top_menu_editor").style.display = "none";
    document.getElementById("bottom_menu_editor").style.display = "none";
}

//handles changing activeTool in editor
//ha ha