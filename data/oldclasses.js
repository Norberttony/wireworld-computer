class Map2D {
    constructor(){
        this.values = {};
    }
    getValue(x, y){
        return this.values[x +"," +y] || 0;
    }
    setValue(x, y, v){
        if (v == 0) delete this.values[x +"," +y];
        else this.values[x +"," +y] = v;
    }
    //compresses map into a 1D array and a width.
    compress(){
        let array = [];
        let domain = this.domain;
        let range = this.range;
        let w = domain[1] -domain[0] +1;
        for (let s = 0; s < (domain[1] -domain[0] +1) *(range[1] -range[0] +1); s++){
            console.log(s, s %w, Math.floor(s/w));
            array[s] = this.getValue(s %w +domain[0], Math.floor(s/w) +range[0]);
        }
        return [array, w];
    }
    //compresses map into a 2D array.
    get Array2D(){
        let array = [];
        let domain = this.domain;
        let range = this.range;
        for (let x = 0; x < domain[1] -domain[0]; x++){
            array[x] = [];
            for (let y = 0; y < range[1] -range[0]; y++){
                array[x][y] = this.getValue(x, y);
            }
        }
        return array;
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
    constructor(map){
        let compression = map.compress();
        this.array = new Uint8ClampedArray(compression[0]);
        this.width = compression[1];
    }
    getValue(x, y){
        return this.values[x +"," +y] || 0;
    }
    setValue(x, y, v){
        if (v == 0) delete this.values[x +"," +y];
        else this.values[x +"," +y] = v;
    }
}

class Wireworld_Automata {
    constructor(){
        this.values = [];
        this.wires = [];//stores all coordinates of all wires in index form
    }
    iterate(){
        
    }
    draw(ctx){
        
    }
    set values(v){
        console.log("Set values");
    }
}
