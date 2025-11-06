/*
 *  Some handy functions for searching property names/values in a particular
 *  scope, either for a literal string or a regex.
 * 
 *  Examples:
 *  1. Match property name on specific string:
 *       console.log(propFind(window, 'INSTALLED', 'window'));
 *  2. Match property name on a regex:
 *       console.log(propFind(window, /INSTAL/, 'window'));
 *  3. Match property value on string:
 *       console.log(valueFind(window, 'Chrome', 'window'));
 *  4. Match property value on regex:
 *       console.log(valueFind(window, /eyJ/, 'window'))'
 */

function propFind(object, key, path) {
    let pe = new PropEnumerator(object, key, path, function(obj, prop) {
        return ((typeof key === 'string' && prop === key) ||
            (key instanceof RegExp && key.test(prop)));
    });
    return pe.matches;
}

function valueFind(object, value, path) {
    let pe = new PropEnumerator(object, value, path, function(obj, prop) {
        return ((typeof value === 'string' && obj[prop] === value) ||
            (value instanceof RegExp && value.test(obj[prop])));
    });
    return pe.matches;
}

class PropEnumerator {
    constructor(object, key, path, matchFunc) {
        this.searched = [];
        this.matches = [];
        this.object = object;
        this.key = key;
        this.path = path;
        this.matchFunc = matchFunc;
        this.find(object, key, path);
    }
    find(object, key, path) {
        console.debug("Searching path: " + path, object);
        // push current into searched
        this.searched.push(object);

        // Iterate over all keys in object
        for(let k in object) {
            // If the prop key matches the key searching for

            if (this.matchFunc(object, k)) {
                let match = {
                    'match_path': path, 
                    'match_obj': object,
                    'prop_path': path + '.' + k, 
                    'key': k, 
                    'value': object[k]};
                this.matches.push(match);
            }

            // If the current property is an object, search it's properites
            let propVal = object[k]; 
            if (propVal && typeof propVal === 'object') {
                // Detect and prevent circular references
                if (propVal === object) continue;

                // Don't scan objects that have already been searched
                if (this.searched.some(o => o === propVal)) continue;

                this.find(propVal, key, path + '.' + k);
            }
        };
    }
}
