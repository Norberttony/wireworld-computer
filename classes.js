class Map2D {
    constructor(){
        this.values = {};
    }
    getValue(x, y){
        return this.values[x +"," +y];
    }
    setValue(x, y, v){
        this.values[x +"," +y] = v;
    }
    compress(){
        let domain = this.domain;
        let range = this.range;
        let w = domain[1] -domain[0] +1;
        let h = range[1] -range[0] +1;
        let array = new Uint8ClampedArray(w *h *4);
        for (let s = 0; s < array.length; s += 4){
            array[s] = this.getValue(s/4 %w +domain[0], Math.floor((s/4)/w) +range[0]);
        }
        return new CompressedMap2D(w, h, array);
    }
    getNeighbours(x, y){
        let wires = [];
        for (let i = -1; i <= 1; i++){
            for (let j = -1; j <= 1; j++){
                if (i == 0 && j == 0) continue;
                else if (this.getValue(x +i, y +j) == 1) wires.push((this.w *y) +x);
            }
        }
    }
    get domain(){
        let coords = Object.keys(this.values);
        let least = Infinity;
        let most = -Infinity;
        for (let i = 0; i < coords.length; i++){
            let x = parseInt(coords[i].split(",")[0])
            if (x < least) least = x;
            if (x > most) most = x;
        }
        return [least, most];
    }
    get range(){
        let coords = Object.keys(this.values);
        let least = Infinity;
        let most = -Infinity;
        for (let i = 0; i < coords.length; i++){
            let y = parseInt(coords[i].split(",")[1])
            if (y < least) least = y;
            if (y > most) most = y;
        }
        return [least, most];
    }
}

class CompressedMap2D {
    constructor(w, h, values){
        this.values = values || new Uint8ClampedArray(w *h *4);

        this.w = w;
        this.h = h;
    }
    getValue(x, y){
        return this.values[(this.w *y +x) *4];
    }
    setValue(x, y, v){
        this.values[(this.w *y +x) *4] = v;
    }
    valuesOfNeighbours(index){
        let amt = 0;
        let min = -1;
        let max = 1;
        if (index % (this.w *4) == 0) min = 0;
        else if (index % (this.w *4) == this.w *4 -4) max = 0;
        for (let i = -1; i <= 1; i++){
            for (let j = -1; j <= 1; j++){
                if (i == 0 && j == 0) continue;
                else if (this.values[index +(i +j *this.w) *4] == 2) amt++;
                //if (start != null) console.log("neighborhood: " +(performance.now() -start));
                //if (amt >= t) return true;
            }
        }
        return 0 < amt && amt < 3;
    }
    getNeighbours(index){
        let wires = [];
        let min = -1;
        let max = 1;
        if (index % this.w == 0) min = 0;
        else if (index % this.w == this.w -1) max = 0;
        for (let i = min; i <= max; i++){
            for (let j = -1; j <= 1; j++){
                if (i == 0 && j == 0) continue;
                else if (this.values[index +(i +j *this.w) *4] == 1) wires.push(index +(i +j *this.w) *4);
            }
        }
        return wires;
    }
    compressToText(){
        let txt = "";
        for (let i = 0; i < this.values.length; i += 4){
            if (this.values[i] == 0) txt += " ";
            else if (this.values[i] == 1) txt += "#";
            else if (this.values[i] == 2) txt += "@";
            else if (this.values[i] == 3) txt += "~";
            if ((i/4) % this.w == 0) txt += "\n";
        }
        return txt;
    }
}

class Wireworld_Automaton {
    constructor(colors, stringMap = "", w = 632){
        stringMap = stringMap.replace(/(\r\n|\n|\r)/gm, "");
        this.colors = colors;
        this.map = new Map2D();
        this.wires = []; //as in, only wires that have to be checked.
        this.electrons = [];
        this.electronTails = [];

        for (let i = 0; i < stringMap.length; i++){
            let v = 0;
            if (stringMap[i] == "#") v = 1;
            else if (stringMap[i] == "@") v = 2;
            else if (stringMap[i] == "~"){ v = 3; }
            if (v != 0) this.map.setValue(i %w, Math.floor(i/w), v);
        }
        this.compressedMap = this.map.compress();
        for (let i = 0; i < this.compressedMap.values.length; i += 4){
            if (this.compressedMap.values[i] == 2) this.electrons.push(i);
            else if (this.compressedMap.values[i] == 3) this.electronTails.push(i);
        }
        for (let i = 0; i < this.electrons.length; i++){
            for (let j = -1; j <= 1; j++){
                for (let k = -1; k <= 1; k++){
                    if (j == 0 && k == 0) continue;
                    else if (this.compressedMap.values[this.electrons[i] +(j +k *this.compressedMap.w) *4] == 1) this.wires.push(this.electrons[i] +(j +k *this.compressedMap.w) *4);
                }
            }
        }
    }
    draw(ctx){
        const values = new Uint8ClampedArray(this.compressedMap.values);
        for (let i = 0; i < values.length; i += 4){
            if (values[i] == 0) continue;
            const color = this.colors[values[i]];
            values[i] = color[0];
            values[i +1] = color[1];
            values[i +2] = color[2];
            values[i +3] = color[3];
        }
        ctx.putImageData(new ImageData(values, this.compressedMap.w, this.compressedMap.h), 0, 0);
    }
    iterate(){
        
        const newWires = [];
        let newElectrons = [];
        const newElectronTails = this.electrons;

        //some wires become electrons
        for (let i = 0; i < this.wires.length; i++){
            if (this.compressedMap.valuesOfNeighbours(this.wires[i])){
                newElectrons.push(this.wires[i]);
            }
        }
        newElectrons = [...new Set(newElectrons)];

        //every electron tail becomes a wire
        for (let i = 0; i < this.electronTails.length; i++){
            this.compressedMap.values[this.electronTails[i]] = 1;
        }

        //every electron becomes an electron tail
        for (let i = 0; i < this.electrons.length; i++){
            this.compressedMap.values[this.electrons[i]] = 3;
        }

        //sets all new electrons as being electrons
        for (let i = 0; i < newElectrons.length; i++){
            this.compressedMap.values[newElectrons[i]] = 2;
        }

        //gets new wires that may become electrons next generation.
        for (let i = 0; i < newElectrons.length; i++){
            for (let j = -1; j <= 1; j++){
                for (let k = -1; k <= 1; k++){
                    if (j == 0 && k == 0) continue;
                    if (this.compressedMap.values[newElectrons[i] +(j +k *this.compressedMap.w) *4] == 1) newWires.push(newElectrons[i] +(j +k *this.compressedMap.w) *4);
                }
            }
        }

        this.wires = newWires;
        this.electrons = newElectrons;
        this.electronTails = newElectronTails;
    }
}

//basic keybinds that only accept one key per action, no combos.
var keyBinds = {
    "Play/Pause": " ",
    "Step": "Control",
    "Zoom": "Scroll wheel",
    "Pan": "Click and drag"
};
