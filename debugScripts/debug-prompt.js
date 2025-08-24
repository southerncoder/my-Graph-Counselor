import { GraphAgent } from '../dist/agents/graphAgent.js';import { GraphAgent } from '../dist/agents/graphAgent.js';

import { DataLoader } from '../dist/utils/dataLoader.js';import { DataLoader } from '../dist/utils/dataLoader.js';



async function debugPrompt() {async function debugPrompt() {

  console.log('🔍 Debug Prompt Construction');  console.log('🔍 Debug Prompt Construction');

    

  // Load data  // Load data

  const dataLoader = new DataLoader();  const dataLoader = new DataLoader();

  const result = await dataLoader.loadDataset('amazon');  const result = await dataLoader.loadDataset('amazon');

    

  // Create agent without provider for now  // Create agent without provider for now

  const agent = new GraphAgent(  const agent = new GraphAgent(

    result.graphData,    result.graphData,

    result.nodeTextKeys,    result.nodeTextKeys,

    result.dataset,    result.dataset,

    { provider: 'lmstudio', model: 'qwen/qwen3-4b-thinking-2507' }    { provider: 'lmstudio', model: 'qwen/qwen3-4b-thinking-2507' }

  );  );

    

  const question = "Could you specify the brand of Dolica DC-BP511 1400mAh Canon Battery?";  const question = "Could you specify the brand of Dolica DC-BP511 1400mAh Canon Battery?";

    

  console.log('\n📝 Question:', question);  console.log('\n📝 Question:', question);

  console.log('\n🎯 Expected answer: Dolica');  console.log('\n🎯 Expected answer: Dolica');

    

  // Check if we can access the buildPrompt method  // Check if we can access the buildPrompt method

  console.log('\n🔍 Agent methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(agent)).filter(m => m.includes('prompt') || m.includes('Prompt')));  console.log('\n🔍 Agent methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(agent)).filter(m => m.includes('prompt') || m.includes('Prompt')));

    

  // Let's try to manually construct what should be sent  // Let's try to manually construct what should be sent

  console.log('\n📊 Graph data sample:');  console.log('\n� Graph data sample:');

  console.log('Items:', Object.keys(result.graphData.item).slice(0, 3));  console.log('Items:', Object.keys(result.graphData.item).slice(0, 3));

  console.log('Brands:', Object.keys(result.graphData.brand).slice(0, 3));  console.log('Brands:', Object.keys(result.graphData.brand).slice(0, 3));

    

  // Check first item  // Check first item

  const firstItemId = Object.keys(result.graphData.item)[0];  const firstItemId = Object.keys(result.graphData.item)[0];

  const firstItem = result.graphData.item[firstItemId];  const firstItem = result.graphData.item[firstItemId];

  console.log('\nFirst item:', firstItemId, '->', firstItem);  console.log('\\nFirst item:', firstItemId, '->', firstItem);

    

  // Check first brand  // Check first brand

  const firstBrandId = Object.keys(result.graphData.brand)[0];  const firstBrandId = Object.keys(result.graphData.brand)[0];

  const firstBrand = result.graphData.brand[firstBrandId];  const firstBrand = result.graphData.brand[firstBrandId];

  console.log('\nFirst brand:', firstBrandId, '->', firstBrand);  console.log('\nFirst brand:', firstBrandId, '->', firstBrand);

}}



debugPrompt().catch(console.error);debugPrompt().catch(console.error);
}
}

debugPrompt().catch(console.error);