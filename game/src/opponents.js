// 12 named opponents. A run climbs 10 floors: 9 drawn from the first 11 in
// seeded order, then the Floodwarden waits on floor 10.
export const OPPONENTS = [
  { name: 'Puddle Imp', title: 'Splashes first, thinks later', hp: 22, suits: ['tide', 'gale'], face: '◉' },
  { name: 'Cinder Clerk', title: 'Files every burn in triplicate', hp: 25, suits: ['ember', 'tide'], face: '▣' },
  { name: 'Moss Accountant', title: 'Poison, compounded daily', hp: 27, suits: ['grove', 'tide'], face: '✿' },
  { name: 'Gusty Gambler', title: 'Bets the whole hand, every hand', hp: 28, suits: ['gale', 'ember'], face: '♠' },
  { name: 'Boiler Knight', title: 'Armour first, questions never', hp: 33, suits: ['tide', 'ember'], face: '♞' },
  { name: 'Venom Librarian', title: 'Shhh. It stings.', hp: 31, suits: ['grove', 'gale'], face: '☘' },
  { name: 'Storm Auctioneer', title: 'Sold! To the drowning bidder', hp: 35, suits: ['gale', 'tide'], face: '⚖' },
  { name: 'Magma Magistrate', title: 'The verdict is hot', hp: 38, suits: ['ember', 'grove'], face: '⚑' },
  { name: 'Drowned Duchess', title: 'Her court is underwater', hp: 40, suits: ['tide', 'grove'], face: '♛' },
  { name: 'Ashen Admiral', title: 'Commands a fleet of cinders', hp: 43, suits: ['ember', 'gale'], face: '⚓' },
  { name: 'Thorn Regent', title: 'Rules by slow poison', hp: 45, suits: ['grove', 'ember'], face: '♜' },
  { name: 'THE FLOODWARDEN', title: 'Keeper of the last dry chair', hp: 58, suits: ['tide', 'ember', 'gale', 'grove'], face: '♚' },
];
