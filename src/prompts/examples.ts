/**
 * Few-shot examples for different datasets - TypeScript port of graph_fewshots.py
 */

import { DatasetName } from '../types/index.js';

// Shortened examples for better performance
export const SHORT_EXAMPLES: Record<DatasetName, string> = {
  maple: `Question: When was the paper Strongly Interacting Higgs Sector in the Minimal Standard Model published?
Thought 1: The question is asking some basic information of a node (Strongly Interacting Higgs Sector in the Minimal Standard Model). We need to find the node in the graph and check the node feature (year) from the graph.
Action 1: Feature[Retrieve[Strongly Interacting Higgs Sector in the Minimal Standard Model], year]
Observation 1: The ID of this node is 3101448248. The year is 1993.
Thought 2: The published year of this paper is 1993.
Action 2: Finish[1993]

Question: How many authors do the paper Mass Accretion Rates in Self-Regulated Disks of T Tauri Stars have?
Thought 1: The question is asking information of a node (Mass Accretion Rates in Self-Regulated Disks of T Tauri Stars). We need to find the node in the graph.
Action 1: Degree[Retrieve[Mass Accretion Rates in Self-Regulated Disks of T Tauri Stars], author]
Observation 1: The ID of this node is 2090642949. Degree is 2.
Thought 2: The number of the authors is 2.
Action 2: Finish[2]`,

  amazon: `Question: What is the price of the item Purple Sequin Tiny Dancer Tutu Ballet Dance Fairy Princess Costume Accessory?
Thought 1: The question is asking the price of a item node (Purple Sequin Tiny Dancer Tutu Ballet Dance Fairy Princess Costume Accessory). We need to find the node in the graph and check the node feature (price) from the graph.
Action 1: Feature[Retrieve[Purple Sequin Tiny Dancer Tutu Ballet Dance Fairy Princess Costume Accessory], price]
Observation 1: The ID of this node is item_37214. The price of the item is 6.99.
Thought 2: The price of the item is 6.99.
Action 2: Finish[6.99]

Question: What is the brand of Samsung Galaxy Phone?
Thought 1: The question is asking the brand of an item (Samsung Galaxy Phone). We need to find the item node and get its brand neighbor.
Action 1: Retrieve[Samsung Galaxy Phone]
Observation 1: The ID of this node is item_42345.
Thought 2: Now get the brand neighbor of this item.
Action 2: Neighbor[item_42345, brand]
Observation 2: ['brand_1234']
Thought 3: Get the name of the brand node.
Action 3: Feature[brand_1234, name]
Observation 3: Samsung
Thought 4: The brand is Samsung.
Action 4: Finish[Samsung]

Question: Could you specify the brand of Dolica DC-BP511 1400mAh Canon Battery?
Thought 1: I need to find the item node for "Dolica DC-BP511 1400mAh Canon Battery" and then get its brand.
Action 1: Retrieve[Dolica DC-BP511 1400mAh Canon Battery]
Observation 1: The ID of this node is item_0.
Thought 2: Now I need to get the brand neighbors of this item.
Action 2: Neighbor[item_0, brand]
Observation 2: ['brand_0']
Thought 3: Now I need to get the name of the brand node.
Action 3: Feature[brand_0, name]
Observation 3: Dolica
Thought 4: The brand of the Dolica DC-BP511 1400mAh Canon Battery is Dolica.
Action 4: Finish[Dolica]

Question: How many also_viewed_item does item The Sherlock Holmes Audio Collection have?
Thought 1: The question is asking information of a item node (The Sherlock Holmes Audio Collection). We need to find the node in the graph and calculate the node's also_viewed_item neighbor degree from the graph.
Action 1: Degree[Retrieve[The Sherlock Holmes Audio Collection], also_viewed_item]
Observation 1: The ID of this node is item_1048236. 9
Thought 2: The number of also_viewed_item neighbors is 9.
Action 2: Finish[9]`,

  biomedical: `Question: What compounds can be used to treat Crohn's disease? Please answer the compound names rather than IDs.
Thought 1: The question is related to a disease node (Crohn's disease). We need to find the node in the graph.
Action 1: Retrieve[Crohn's disease]
Observation 1: The ID of this node is DOID:8778.
Thought 2: The question is asking the compounds which can be used to treat a disease, we need to check the node's 'Compound-treats-Disease' neighbor from the graph and get their names.
Action 2: Feature[Neighbor[DOID:8778, Compound-treats-Disease], name]
Observation 2: ['DB01014', 'DB00244', 'DB00795', 'DB00993', 'DB00635', 'DB01033'] Balsalazide, Balsalazide, Mesalazine, Sulfasalazine, Azathioprine, Prednisone, Mercaptopurine
Thought 3: The name of compounds are Balsalazide, Mesalazine, Sulfasalazine, Azathioprine, Prednisone, Mercaptopurine.
Action 3: Finish[Balsalazide, Mesalazine, Sulfasalazine, Azathioprine, Prednisone, Mercaptopurine]

Question: How many side effects does Caffeine have?
Thought 1: The question is related to a compound node (Caffeine). We need to find the node in the graph and calculate the number of the node's 'Compound-causes-Side Effect' neighbors from the graph.
Action 1: Degree[Retrieve[Caffeine], 'Compound-causes-Side Effect']
Observation 1: The ID of this node is DB00201. 58
Thought 2: TThe number of 'Compound-causes-Side Effect' neighbors are 58.
Action 2: Finish[58]`,

  dblp: `Question: What organization is researcher Greg Daville from?
Thought 1: The question is asking about the organization of a researcher named Greg Daville. We need to find the node corresponding to Greg Daville in the graph and check the node's organization feature from the graph.
Action 1: Feature[Retrieve[Greg Daville], organization]
Observation 1: The ID of this retrieval target node is 53f460a7dabfaee4dc83702a. Hove East Sussex, United Kingdom
Thought 2: The organization of researcher Greg Daville is Hove East Sussex, United Kingdom.
Action 2: Finish[Hove East Sussex, United Kingdom]

Question: How many papers are written by author Nicholas Lydon?
Thought 1: The question is asking for the number of papers written by a specific author (Nicholas Lydon). We need to find the author node in the graph and calculate the "paper" neighbor degree of this node.
Action 1: Degree[Retrieve[Nicholas Lydon], paper]
Observation 1: The ID of this retrieval target node is 53f438c3dabfaedf43596117. 2
Thought 2: The number of the paper neighbors is 2
Action 2: Finish[2]`,

  goodreads: `Question: Who is the author of the book 'The Great Gatsby'?
Thought 1: The question is asking for the author of a specific book (The Great Gatsby). We need to find the book node in the graph and check the book node's author neighbor from the graph.
Action 1: Neighbor[Retrieve[The Great Gatsby], author]
Observation 1: The ID of this book node is 21366268. ['3190']
Thought 2: The ID of the author is 3190. We need to check the name.
Action 2: Feature[3190, name]
Observation 2: F. Scott Fitzgerald
Thought 3: The author of 'The Great Gatsby' is F. Scott Fitzgerald.
Action 3: Finish[F. Scott Fitzgerald]

Question: How many series included the book 'Harry Potter and the Sorcerer's Stone'?
Thought 1: We need to find the book node for 'Harry Potter and the Sorcerer's Stone' to determine its series and calculate the node's series neighbor degree from the graph.
Action 1: Degree[Retrieve[Harry Potter and the Sorcerer's Stone], series]
Observation 1: The ID of this book node is 27421523. 1
Thought 2: The number of series neighbors is 1.
Action 2: Finish[1]`,

  legal: `Question: Who are the judges that involved in the opinion_cluster: <p>Constitutional law — Title of act — Mortgage—Deed—Liability of grantee — Act of June IB, 1878, P. L. BOB.</p> <p>1. The Act of June 12, 1878, P. L. 205, entitled "An Act to define the liability of grantees of real estate for the incumbrances thereon," is sufficiently comprehensive in its title to cover both the first and second sections of the act, and does not violate art. Ill, sec. 3 of the constitution of Pennsylvania.</p> <p>2. Where an owner of land creates two mortgages thereon and then conveys the property subject to the mortgages, the grantee covenanting in the deed itself to assume and pay the mortgages as a part of the consideration, and thereafter the grantee conveys the land to another person without expressly assuming any continuing liability to pay the mortgages, such grantee is not liable to the mortgag^ for payment of the mortgages. £V</p>?
Thought 1: The question is asking the judges of this opinion_cluster node. We need to find the node in the graph and check the node's 'judges' feature from the graph.
Action 1: Feature[Retrieve[<p>Constitutional law — Title of act — Mortgage—Deed—Liability of grantee — Act of June IB, 1878, P. L. BOB.</p> <p>1. The Act of June 12, 1878, P. L. 205, entitled "An Act to define the liability of grantees of real estate for the incumbrances thereon," is sufficiently comprehensive in its title to cover both the first and second sections of the act, and does not violate art. Ill, sec. 3 of the constitution of Pennsylvania.</p> <p>2. Where an owner of land creates two mortgages thereon and then conveys the property subject to the mortgages, the grantee covenanting in the deed itself to assume and pay the mortgages as a part of the consideration, and thereafter the grantee conveys the land to another person without expressly assuming any continuing liability to pay the mortgages, such grantee is not liable to the mortgag^ for payment of the mortgages. £V</p>], judges]
Observation 1: The ID of this node is opc-6381448.  Brown, Elkin, Fell, Mestrezat, Moschzisker, Potter, Stewart
Thought 2: The judges of this opinion cluster is Brown, Elkin, Fell, Mestrezat, Moschzisker, Potter, Stewart
Action 2: Finish[Brown, Elkin, Fell, Mestrezat, Moschzisker, Potter, Stewart]

Question: How many opinions are contained in this opinion_cluster: <p>A general statement that the decision of a state court is against the constitutional rights of the objecting party, or against the Fourteenth Amendment, or that it is without due process of law,-particularly when these objections appear only in specifications of error, so called, will not raise a Federal question, even where the judgment is a final one within Rev. Stat. § 709.</p> <p>In these cases there was no final judgment, such as is provided for in Rev. Stat. § 709, and there does not appear to have arisen any Federal question whatever.</p>'},
Thought 1: The question is asking the number of the opinion neighbors of this node. We need to find the node in the graph and calculate the node's "opinion" neighbor degree from the graph.
Action 1: Degree[Retrieve[<p>A general statement that the decision of a state court is against the constitutional rights of the objecting party, or against the Fourteenth Amendment, or that it is without due process of law,-particularly when these objections appear only in specifications of error, so called, will not raise a Federal question, even where the judgment is a final one within Rev. Stat. § 709.</p> <p>In these cases there was no final judgment, such as is provided for in Rev. Stat. § 709, and there does not appear to have arisen any Federal question whatever.</p>], opinion]
Observation 1: The ID of this node is opc-94592. 1
Thought 2: The number of the opinion neighbors is 1
Action 2: Finish[1]`,

  test: `Question: What is the publication year of "Advanced Graph Neural Networks"?
Thought 1: I need to find the publication year of the paper "Advanced Graph Neural Networks".
Action 1: Retrieve[Advanced Graph Neural Networks]
Observation 1: Found paper with title "Advanced Graph Neural Networks"
Thought 2: Now I need to get the year feature from this paper.
Action 2: Feature[paper_001, year]
Observation 2: 2023
Thought 3: The publication year is 2023.
Action 3: Finish[2023]`
};

// Planning examples with plan steps
export const PLAN_EXAMPLES: Record<DatasetName, string> = {
  maple: `Question: When was the paper Strongly Interacting Higgs Sector in the Minimal Standard Model published?
Plan 1: The question is asking the published time of a node (Strongly Interacting Higgs Sector in the Minimal Standard Model). Thus, we need to locate the relevant paper and extract the published year from the graph.
Thought 1: We need to find the node in the graph and check the node feature (year) from the graph.
Action 1: Feature[Retrieve[Strongly Interacting Higgs Sector in the Minimal Standard Model], year]
Observation 1: The ID of this node is 3101448248. The year is 1993.
Plan 2: The question is asking the published time of a node (Strongly Interacting Higgs Sector in the Minimal Standard Model). We get the answer: 1993
Thought 2: The published year of this paper is 1993.
Action 2: Finish[1993]`,

  amazon: `Question: What is the brand of item Dr. Suess 19163 Dr. Seuss Puzzle 3 Pack Bundle?
Plan 1: The question is asking brand of a item node (Dr. Suess 19163 Dr. Seuss Puzzle 3 Pack Bundle). We need to find the node and get its brand in the graph.
Thought 1: We need to find the node in the graph and then check the node's brand neighbor from the graph.
Action 1: Neighbor[Retrieve[Dr. Suess 19163 Dr. Seuss Puzzle 3 Pack Bundle], brand]
Observation 1: The ID of this node is 0000191639. ['brand_5']
Plan 2: The question is asking brand of a item node (Dr. Suess 19163 Dr. Seuss Puzzle 3 Pack Bundle). We get the ID of the brand node. Thus, we need to get the brand name.
Thought 2: The brand of item is ['brand_5']. The ID of this brand node is brand_5. We need to check the brand node's feature (name) from the graph.
Action 2: Feature[brand_5, name]
Observation 2: Dr. Seuss.
Plan 3: The question is asking brand of a item node (Dr. Suess 19163 Dr. Seuss Puzzle 3 Pack Bundle). We get the answer: Dr. Seuss.
Thought 3: The brand name of the item is Dr. Seuss.
Action 3: Finish[Dr. Seuss]`,

  biomedical: `Question: What compounds can be used to treat Crohn's disease? Please answer the compound names rather than IDs.
Plan 1: The question is asking the compounds which can be used to treat a disease (Crohn's disease). We need to find the node in the graph and then find the compounds which can be used to treat this disease.
Thought 1: We need to find the node in the graph.
Action 1: Retrieve[Crohn's disease]
Observation 1: The ID of this node is DOID:8778.
Plan 2: The question is asking the compounds which can be used to treat a disease (Crohn's disease). We have the ID of this node. Thus, we need to find the compounds which can be used to treat this disease.
Thought 2: We need to check the node's 'Compound-treats-Disease' neighbor from the graph and get their names.
Action 2: Feature[Neighbor[DOID:8778, Compound-treats-Disease], name]
Observation 2: ['DB01014', 'DB00244', 'DB00795', 'DB00993', 'DB00635', 'DB01033'] Balsalazide, Balsalazide, Mesalazine, Sulfasalazine, Azathioprine, Prednisone, Mercaptopurine
Plan 3: The question is asking the compounds which can be used to treat a disease (Crohn's disease). We get the answer: Balsalazide, Mesalazine, Sulfasalazine, Azathioprine, Prednisone, Mercaptopurine.
Thought 3: The name of compounds are Balsalazide, Mesalazine, Sulfasalazine, Azathioprine, Prednisone, Mercaptopurine.
Action 3: Finish[Balsalazide, Mesalazine, Sulfasalazine, Azathioprine, Prednisone, Mercaptopurine]`,

  dblp: `Question: What organization is researcher Greg Daville from?
Plan 1: The question is asking about the organization of a researcher named Greg Daville. We need to find the node of Greg Daville in the graph and check the node's organization feature from the graph.
Thought 1: We need to find the node corresponding to Greg Daville in the graph and check the node's organization feature from the graph.
Action 1: Feature[Retrieve[Greg Daville], organization]
Observation 1: The ID of this retrieval target node is 53f460a7dabfaee4dc83702a. Hove East Sussex, United Kingdom
Plan 2: The question is asking about the organization of a researcher named Greg Daville. We have the answer: Hove East Sussex, United Kingdom
Thought 2: The organization of researcher Greg Daville is Hove East Sussex, United Kingdom.
Action 2: Finish[Hove East Sussex, United Kingdom]`,

  goodreads: `Question: Who is the author of the book 'The Great Gatsby'?
Plan 1: The question is asking for the author of a specific book (The Great Gatsby). We need to find the book node and then get its author.
Thought 1: We need to find the book node in the graph and check the book node's author neighbor from the graph.
Action 1: Neighbor[Retrieve[The Great Gatsby], author]
Observation 1: The ID of this book node is 21366268. ['3190']
Plan 2: The question is asking for the author of a specific book (The Great Gatsby). We have the author's ID. Thus, we need to get the author's name.
Thought 2: The ID of the author is 3190. We need to check the name.
Action 2: Feature[3190, name]
Observation 2: F. Scott Fitzgerald
Plan 3: The question is asking for the author of a specific book (The Great Gatsby). We have the answer: F. Scott Fitzgerald.
Thought 3: The author of 'The Great Gatsby' is F. Scott Fitzgerald.
Action 3: Finish[F. Scott Fitzgerald]`,

  legal: `Question: Who are the judges that involved in the opinion_cluster: <p>Constitutional law — Title of act — Mortgage—Deed—Liability of grantee — Act of June IB, 1878, P. L. BOB.</p> <p>1. The Act of June 12, 1878, P. L. 205, entitled "An Act to define the liability of grantees of real estate for the incumbrances thereon," is sufficiently comprehensive in its title to cover both the first and second sections of the act, and does not violate art. Ill, sec. 3 of the constitution of Pennsylvania.</p> <p>2. Where an owner of land creates two mortgages thereon and then conveys the property subject to the mortgages, the grantee covenanting in the deed itself to assume and pay the mortgages as a part of the consideration, and thereafter the grantee conveys the land to another person without expressly assuming any continuing liability to pay the mortgages, such grantee is not liable to the mortgag^ for payment of the mortgages. £V</p>?
Plan 1: The question is asking the judges of this opinion_cluster node. We need to find the node in the graph and then get the judges.
Thought 1: We need to find the node in the graph and check the node's 'judges' feature from the graph.
Action 1: Feature[Retrieve[<p>Constitutional law — Title of act — Mortgage—Deed—Liability of grantee — Act of June IB, 1878, P. L. BOB.</p> <p>1. The Act of June 12, 1878, P. L. 205, entitled "An Act to define the liability of grantees of real estate for the incumbrances thereon," is sufficiently comprehensive in its title to cover both the first and second sections of the act, and does not violate art. Ill, sec. 3 of the constitution of Pennsylvania.</p> <p>2. Where an owner of land creates two mortgages thereon and then conveys the property subject to the mortgages, the grantee covenanting in the deed itself to assume and pay the mortgages as a part of the consideration, and thereafter the grantee conveys the land to another person without expressly assuming any continuing liability to pay the mortgages, such grantee is not liable to the mortgag^ for payment of the mortgages. £V</p>], judges]
Observation 1: The ID of this node is opc-6381448.  Brown, Elkin, Fell, Mestrezat, Moschzisker, Potter, Stewart
Plan 2: The question is asking the judges of this opinion_cluster node. We get the answer: Brown, Elkin, Fell, Mestrezat, Moschzisker, Potter, Stewart.
Thought 2: The judges of this opinion cluster is Brown, Elkin, Fell, Mestrezat, Moschzisker, Potter, Stewart
Action 2: Finish[Brown, Elkin, Fell, Mestrezat, Moschzisker, Potter, Stewart]`,

  test: `Question: What is the publication year of "Advanced Graph Neural Networks"?
Plan 1: The question is asking for the publication year of a specific paper. We need to find the paper and get its year.
Thought 1: I need to find the publication year of the paper "Advanced Graph Neural Networks".
Action 1: Retrieve[Advanced Graph Neural Networks]
Observation 1: Found paper with title "Advanced Graph Neural Networks"
Plan 2: Now I need to get the year feature from this paper.
Thought 2: Now I need to get the year feature from this paper.
Action 2: Feature[paper_001, year]
Observation 2: 2023
Plan 3: The question is asking for the publication year. We have the answer: 2023.
Thought 3: The publication year is 2023.
Action 3: Finish[2023]`
};

/**
 * Get examples for a dataset
 */
export function getExamples(dataset: DatasetName, type: 'short' | 'plan' = 'short'): string {
  if (type === 'plan') {
    return PLAN_EXAMPLES[dataset] || '';
  }
  return SHORT_EXAMPLES[dataset] || '';
}

/**
 * Get examples based on strategy
 */
export function getExamplesByStrategy(dataset: DatasetName, strategy: string): string {
  if (strategy.includes('plan')) {
    return getExamples(dataset, 'plan');
  }
  return getExamples(dataset, 'short');
}