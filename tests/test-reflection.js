"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Simple test for the GraphReflectAgent
 */
var graphReflectAgent_js_1 = require("./dist/agents/graphReflectAgent.js");
var actionExecutor_js_1 = require("./dist/tools/actionExecutor.js");
var graphTools_js_1 = require("./dist/tools/graphTools.js");
var retriever_js_1 = require("./dist/tools/retriever.js");
// Create test configuration
var agentConfig = {
    model: 'test-model',
    temperature: 0.1,
    maxTokens: 1000,
    maxSteps: 5,
    maxReflections: 3,
    reflexionStrategy: 'Reflexion',
    compoundStrategy: 'None',
    dataset: 'amazon'
};
var modelConfig = {
    provider: 'openai',
    model: 'gpt-3.5-turbo',
    temperature: 0.1,
    maxTokens: 1000
};
// Create mock graph tools
var mockGraphTools = new graphTools_js_1.GraphTools({ amazon: { '1': { name: 'Test Product', price: '10.99' } } }, 'amazon');
// Create mock retriever  
var mockRetriever = new retriever_js_1.GraphRetriever(mockGraphTools, {
    model: 'test-model',
    topK: 5
});
// Mock executor
var mockExecutor = new actionExecutor_js_1.GraphActionExecutor(mockGraphTools, mockRetriever);
// Create reflection agent
var reflectAgent = new graphReflectAgent_js_1.GraphReflectAgent(agentConfig, modelConfig, mockExecutor, 'amazon', 'Test graph definition', 'Test examples');
// Test basic functionality
function testReflectionSystem() {
    return __awaiter(this, void 0, void 0, function () {
        var initialReflectionData, updatedReflectionData, resetReflectionData;
        return __generator(this, function (_a) {
            console.log('Testing GraphReflectAgent...');
            try {
                console.log('Created reflection agent successfully!');
                console.log('Agent config:', agentConfig);
                initialReflectionData = reflectAgent.getReflectionData();
                console.log('Initial reflection data:', initialReflectionData);
                // Test setting reflection data
                reflectAgent.setReflectionData({
                    reflections: ['Test reflection'],
                    reflectionsStr: 'Test reflection',
                    roundNumber: 2
                });
                updatedReflectionData = reflectAgent.getReflectionData();
                console.log('Updated reflection data:', updatedReflectionData);
                // Reset reflections
                reflectAgent.resetReflections();
                resetReflectionData = reflectAgent.getReflectionData();
                console.log('Reset reflection data:', resetReflectionData);
                console.log('✅ Basic reflection system test passed!');
            }
            catch (error) {
                console.error('❌ Test failed:', error);
                process.exit(1);
            }
            return [2 /*return*/];
        });
    });
}
// Run the test
testReflectionSystem();
