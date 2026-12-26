import { choice, lesson, numeric, objects, q, welcome, explore } from './g1-foundation-helpers';
import { bank, screen } from './g1-counting-helpers';

/** Two independent items per bank skill; mistakes are recorded on the first attempt. */
export const g1Review100 = { ...lesson('g1-u12-l5', 'ვამოწმებ 100-მდე თვლას, რიცხვების წარმოდგენას და დალაგებას.', [
  ...screen(1, welcome('გამეორება: რიცხვები 100-მდე', 'მოდი, მშვიდად შევამოწმოთ ის, რაც ვისწავლეთ. დრო შეზღუდული არ არის.')),
  ...screen(2, explore('review-line', 'ღერძი გამეორებისთვის', 'გადაადგილდი რიცხვით ღერძზე და შეადარე რიცხვები.', { tool: 'zip-number-line' })),
  ...screen(2,
    numeric('obj1','check','რამდენი ვარსკვლავია?',6,'ექვსი ვარსკვლავია.',[],'objectsU03',objects(6,'star',61)),
    numeric('obj2','check','რამდენი თევზია?',8,'რვა თევზია.',[],'objectsU03',objects(8,'fish',19)),
    bank('walk1','forwardBackU03','g1-u03-2-fill-one',411), bank('walk2','forwardBackU03','g1-u03-2-fill-one',439),
    bank('count1','count100','g1-u03-3-neighbour',417), bank('count2','count100','g1-u03-3-fill-one',492)),
  ...screen(3,
    numeric('tens1','check','რომელი რიცხვი აკლია: 20, 30, □, 50?',40,'ათეულებით თვლისას მოდის 40.',[],'skipTens'),
    numeric('tens2','check','რომელი რიცხვი აკლია: 70, □, 90?',80,'ათეულებით თვლისას მოდის 80.',[],'skipTens')),
  ...screen(4,
    bank('target1','targetCount','g1-u03-5-how-many-more',411), bank('target2','targetCount','g1-u03-5-how-many-more',777),
    q('select1','check','აირჩიე 4 ვაშლი.',{type:'collect',total:7,answer:4,glyph:'apple',layout:'scatter',seed:7},'მონიშნულია ოთხი ვაშლი.',[],'selectCount'),
    q('select2','check','აირჩიე 6 ბურთი.',{type:'collect',total:9,answer:6,glyph:'ball',layout:'rows'},'მონიშნულია ექვსი ბურთი.',[],'selectCount')),
  ...screen(5,
    numeric('chart1','check','ასეულის ცხრილში 27-ის მარჯვნივ რა რიცხვია?',28,'მარჯვნივ ერთით მეტია: 28.',[],'hundredChart'),
    numeric('chart2','check','ასეულის ცხრილში 42-ის ქვემოთ რა რიცხვია?',52,'ქვემოთ ათით მეტია: 52.',[],'hundredChart'),
    choice('place1','check','რომელ რიცხვს აჩვენებს ნახატი?', ['23','32','25'],1,'სამი ათეული და ორი ერთეული არის 32.',[],'place100',{type:'quantity',tens:3,ones:2}),
    bank('place2','place100','g1-u04-2-split-choice',411)),
  ...screen(6,
    bank('word1','words100','g1-u04-3-word-to-number',501), bank('word2','words100','g1-u04-3-number-to-word',544),
    bank('line1','line100','g1-u04-4-after',411), bank('line2','line100','g1-u04-4-before',452),
    bank('near1','neighbors100','g1-u04-5-before',410), bank('near2','neighbors100','g1-u04-5-after',429)),
  ...screen(7,
    bank('roman1','roman100','g1-u04-6-symbol-value',510), bank('roman2','roman100','g1-u04-6-value-symbol',512),
    bank('parity1','sortParity','g1-u04-7-even-or-odd',417), bank('parity2','sortParity','g1-u04-7-even-or-odd-large',451),
    bank('symbol1','sortSymbols','g1-u04-8-digit-or-letter',511), bank('symbol2','sortSymbols','g1-u04-8-find-letter',512)),
], 20, ['თვლა', 'ათეულები', 'ასეულის ცხრილი', 'რიცხვების სახელები', 'რომაული ციფრები', 'დალაგება']), minutes:25, screenCount:10 };
