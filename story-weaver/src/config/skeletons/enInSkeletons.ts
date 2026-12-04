import type { StorySkeleton } from '../../types/story.ts';

/**
 * 10 Indian-localized, gentle everyday story skeletons (locale: en-IN).
 * Every beat keeps prose short (<= 22 words, FK grade <= 6), uses positive themes,
 * and ensures each patient-choice slot provides >= 6 curated alternatives.
 */
export const EN_IN_SKELETONS: StorySkeleton[] = [
  {
    id: 'skel_baker_surprise',
    locale: 'en-IN',
    title: 'Hari and the Sweet Surprise',
    theme: 'food',
    sceneKey: 'bakery',
    protagonist: { id: 'char_hari', name: 'Hari', role: 'baker' },
    secondaryCharacters: [
      { id: 'char_savitri', name: 'Savitri', role: 'next-door friend' },
      { id: 'char_kavya', name: 'Kavya', role: 'young helper' },
    ],
    beats: [
      {
        beatId: 'b1_open',
        sceneKey: 'bakery',
        tier: 'core',
        characterIds: ['char_hari'],
        fixedFacts: [
          { id: 'f_hari', type: 'character', canonicalValue: 'Hari', role: 'the baker' },
          { id: 'f_bakery', type: 'place', canonicalValue: 'warm bake shop' },
          { id: 'f_morning', type: 'weather_time', canonicalValue: 'bright dawn' },
        ],
        templateSentences: [
          {
            template: 'It was a {{f_morning}}. {{f_hari}} swept his {{f_bakery}}.',
            factIds: ['f_morning', 'f_hari', 'f_bakery'],
          },
        ],
      },
      {
        beatId: 'b2_choice_treat',
        sceneKey: 'bakery',
        tier: 'core',
        characterIds: ['char_hari'],
        fixedFacts: [{ id: 'f_tray', type: 'action', canonicalValue: 'baked a warm treat' }],
        choiceSlot: {
          slotId: 'slot_treat',
          prompt: 'What sweet treat did Hari bake today?',
          type: 'object',
          pool: [
            { id: 'opt_laddoo', label: 'saffron laddoos', canonicalValue: 'saffron laddoos', iconKey: 'sweet' },
            { id: 'opt_barfi', label: 'coconut barfi', canonicalValue: 'coconut barfi', iconKey: 'sweet' },
            { id: 'opt_cake', label: 'mango cake', canonicalValue: 'mango cake', iconKey: 'cake' },
            { id: 'opt_cookies', label: 'butter cookies', canonicalValue: 'butter cookies', iconKey: 'cookie' },
            { id: 'opt_buns', label: 'sweet milk buns', canonicalValue: 'sweet milk buns', iconKey: 'bread' },
            { id: 'opt_jalebi', label: 'golden jalebi', canonicalValue: 'golden jalebi', iconKey: 'sweet' },
          ],
        },
        templateSentences: [
          {
            template: 'He {{f_tray}} of fresh {{choice}} for his street.',
            factIds: ['f_tray', '{{choice}}'],
          },
        ],
        storytellerReaction: 'What a warm, sweet choice! It smells wonderful already.',
      },
      {
        beatId: 'b3_visit_sec1',
        sceneKey: 'bakery',
        tier: 'mid',
        characterIds: ['char_hari', 'char_savitri'],
        fixedFacts: [
          { id: 'f_savitri', type: 'character', canonicalValue: 'Savitri', role: 'his friend' },
          { id: 'f_basket', type: 'object', canonicalValue: 'cane basket' },
        ],
        templateSentences: [
          {
            template: '{{f_savitri}} came by. She held a neat {{f_basket}}.',
            factIds: ['f_savitri', 'f_basket'],
          },
        ],
      },
      {
        beatId: 'b4_choice_wrap',
        sceneKey: 'bakery',
        tier: 'mid',
        characterIds: ['char_hari'],
        fixedFacts: [{ id: 'f_packed', type: 'action', canonicalValue: 'packed a gift box' }],
        choiceSlot: {
          slotId: 'slot_ribbon',
          prompt: 'How did Hari wrap the gift box?',
          type: 'object',
          pool: [
            { id: 'opt_red_ribbon', label: 'red silk ribbon', canonicalValue: 'red silk ribbon', iconKey: 'ribbon' },
            { id: 'opt_marigold', label: 'marigold blooms', canonicalValue: 'marigold blooms', iconKey: 'flower' },
            { id: 'opt_gold_paper', label: 'gold craft wrap', canonicalValue: 'gold craft wrap', iconKey: 'box' },
            { id: 'opt_green_leaf', label: 'green palm leaves', canonicalValue: 'green palm leaves', iconKey: 'leaf' },
            { id: 'opt_cloth_wrap', label: 'blue cotton cloth', canonicalValue: 'blue cotton cloth', iconKey: 'cloth' },
            { id: 'opt_hand_card', label: 'small note card', canonicalValue: 'small note card', iconKey: 'card' },
          ],
        },
        templateSentences: [
          {
            template: 'He {{f_packed}} with bright {{choice}}.',
            factIds: ['f_packed', '{{choice}}'],
          },
        ],
        storytellerReaction: 'That looks so cheerful and festive!',
      },
      {
        beatId: 'b5_tea_pot',
        sceneKey: 'kitchen',
        tier: 'extended',
        characterIds: ['char_hari', 'char_savitri'],
        fixedFacts: [
          { id: 'f_chai', type: 'object', canonicalValue: 'hot ginger chai' },
          { id: 'f_poured', type: 'action', canonicalValue: 'poured two cups' },
        ],
        templateSentences: [
          {
            template: 'They {{f_poured}} of {{f_chai}} by the sun.',
            factIds: ['f_poured', 'f_chai'],
          },
        ],
      },
      {
        beatId: 'b6_sec2_help',
        sceneKey: 'bakery',
        tier: 'extended',
        characterIds: ['char_hari', 'char_kavya'],
        fixedFacts: [
          { id: 'f_kavya', type: 'character', canonicalValue: 'Kavya', role: 'young helper' },
          { id: 'f_song', type: 'action', canonicalValue: 'hummed a tune' },
        ],
        templateSentences: [
          {
            template: '{{f_kavya}} rang the shop bell and {{f_song}}.',
            factIds: ['f_kavya', 'f_song'],
          },
        ],
      },
      {
        beatId: 'b7_outcome',
        sceneKey: 'bakery',
        tier: 'core',
        characterIds: ['char_hari'],
        fixedFacts: [
          { id: 'f_outcome', type: 'outcome', canonicalValue: 'shared sweets with friends' },
          { id: 'f_happy', type: 'feeling', canonicalValue: 'glad and proud' },
        ],
        templateSentences: [
          {
            template: 'At noon, he {{f_outcome}}. He felt {{f_happy}}.',
            factIds: ['f_outcome', 'f_happy'],
          },
        ],
      },
    ],
  },

  {
    id: 'skel_gardener_can',
    locale: 'en-IN',
    title: 'Savitri and the Garden Morning',
    theme: 'gardens',
    sceneKey: 'garden',
    protagonist: { id: 'char_savitri', name: 'Savitri', role: 'gardener' },
    secondaryCharacters: [
      { id: 'char_ramesh', name: 'Ramesh', role: 'husband' },
      { id: 'char_ananya', name: 'Ananya', role: 'daughter' },
    ],
    beats: [
      {
        beatId: 'b1_open',
        sceneKey: 'garden',
        tier: 'core',
        characterIds: ['char_savitri'],
        fixedFacts: [
          { id: 'f_savitri', type: 'character', canonicalValue: 'Savitri', role: 'the gardener' },
          { id: 'f_lawn', type: 'place', canonicalValue: 'green yard' },
          { id: 'f_dawn', type: 'weather_time', canonicalValue: 'cool dawn' },
        ],
        templateSentences: [
          {
            template: 'In the {{f_dawn}}, {{f_savitri}} stepped into her {{f_lawn}}.',
            factIds: ['f_dawn', 'f_savitri', 'f_lawn'],
          },
        ],
      },
      {
        beatId: 'b2_choice_flower',
        sceneKey: 'garden',
        tier: 'core',
        characterIds: ['char_savitri'],
        fixedFacts: [{ id: 'f_watered', type: 'action', canonicalValue: 'fed fresh blooms' }],
        choiceSlot: {
          slotId: 'slot_bloom',
          prompt: 'Which plants did Savitri care for first?',
          type: 'object',
          pool: [
            { id: 'opt_tulsi', label: 'tulsi herbs', canonicalValue: 'tulsi herbs', iconKey: 'leaf' },
            { id: 'opt_jasmine', label: 'white jasmine buds', canonicalValue: 'white jasmine buds', iconKey: 'flower' },
            { id: 'opt_marigolds', label: 'gold marigolds', canonicalValue: 'gold marigolds', iconKey: 'flower' },
            { id: 'opt_hibiscus', label: 'pink red blooms', canonicalValue: 'pink red blooms', iconKey: 'flower' },
            { id: 'opt_mint', label: 'sweet mint leaves', canonicalValue: 'sweet mint leaves', iconKey: 'leaf' },
            { id: 'opt_roses', label: 'yellow rose plants', canonicalValue: 'yellow rose plants', iconKey: 'flower' },
          ],
        },
        templateSentences: [
          {
            template: 'She {{f_watered}} along the row of {{choice}}.',
            factIds: ['f_watered', '{{choice}}'],
          },
        ],
        storytellerReaction: 'Those blooms make the whole garden shine!',
      },
      {
        beatId: 'b3_sec1',
        sceneKey: 'garden',
        tier: 'mid',
        characterIds: ['char_savitri', 'char_ramesh'],
        fixedFacts: [
          { id: 'f_ramesh', type: 'character', canonicalValue: 'Ramesh', role: 'her husband' },
          { id: 'f_can', type: 'object', canonicalValue: 'brass pot' },
        ],
        templateSentences: [
          {
            template: '{{f_ramesh}} found her {{f_can}}. It sat by the tree.',
            factIds: ['f_ramesh', 'f_can'],
          },
        ],
      },
      {
        beatId: 'b4_choice_visitor',
        sceneKey: 'garden',
        tier: 'mid',
        characterIds: ['char_savitri'],
        fixedFacts: [{ id: 'f_spotted', type: 'action', canonicalValue: 'saw a shy guest' }],
        choiceSlot: {
          slotId: 'slot_guest',
          prompt: 'Who landed near the flower pot?',
          type: 'object',
          pool: [
            { id: 'opt_parrot', label: 'green parrot', canonicalValue: 'green parrot', iconKey: 'bird' },
            { id: 'opt_butterfly', label: 'gold wing moth', canonicalValue: 'gold wing moth', iconKey: 'butterfly' },
            { id: 'opt_sparrow', label: 'tiny brown wren', canonicalValue: 'tiny brown wren', iconKey: 'bird' },
            { id: 'opt_peacock', label: 'blue peacock', canonicalValue: 'blue peacock', iconKey: 'bird' },
            { id: 'opt_sunbird', label: 'bright sunbird', canonicalValue: 'bright sunbird', iconKey: 'bird' },
            { id: 'opt_squirrel', label: 'small gray squirrel', canonicalValue: 'small gray squirrel', iconKey: 'animal' },
          ],
        },
        templateSentences: [
          {
            template: 'She {{f_spotted}}. A {{choice}} sat close by.',
            factIds: ['f_spotted', '{{choice}}'],
          },
        ],
        storytellerReaction: 'Nature loves a friendly courtyard!',
      },
      {
        beatId: 'b5_tea_bench',
        sceneKey: 'garden',
        tier: 'extended',
        characterIds: ['char_savitri', 'char_ramesh'],
        fixedFacts: [
          { id: 'f_bench', type: 'place', canonicalValue: 'wood bench' },
          { id: 'f_rested', type: 'action', canonicalValue: 'sat down' },
        ],
        templateSentences: [
          {
            template: 'Both {{f_rested}} on the {{f_bench}} in soft shade.',
            factIds: ['f_rested', 'f_bench'],
          },
        ],
      },
      {
        beatId: 'b6_sec2',
        sceneKey: 'garden',
        tier: 'extended',
        characterIds: ['char_savitri', 'char_ananya'],
        fixedFacts: [
          { id: 'f_ananya', type: 'character', canonicalValue: 'Ananya', role: 'her daughter' },
          { id: 'f_bouquet', type: 'object', canonicalValue: 'fresh blooms' },
        ],
        templateSentences: [
          {
            template: '{{f_ananya}} tied {{f_bouquet}} for the front hall.',
            factIds: ['f_ananya', 'f_bouquet'],
          },
        ],
      },
      {
        beatId: 'b7_outcome',
        sceneKey: 'garden',
        tier: 'core',
        characterIds: ['char_savitri'],
        fixedFacts: [
          { id: 'f_outcome', type: 'outcome', canonicalValue: 'set bright blooms inside' },
          { id: 'f_joy', type: 'feeling', canonicalValue: 'calm and glad' },
        ],
        templateSentences: [
          {
            template: 'She {{f_outcome}} and felt {{f_joy}}.',
            factIds: ['f_outcome', 'f_joy'],
          },
        ],
      },
    ],
  },

  {
    id: 'skel_fisherman_river',
    locale: 'en-IN',
    title: 'Raghav by the Quiet River',
    theme: 'friends',
    sceneKey: 'river',
    protagonist: { id: 'char_raghav', name: 'Raghav', role: 'boatman' },
    secondaryCharacters: [
      { id: 'char_mohan', name: 'Mohan', role: 'walker' },
      { id: 'char_deepak', name: 'Deepak', role: 'tea vendor' },
    ],
    beats: [
      {
        beatId: 'b1_open',
        sceneKey: 'river',
        tier: 'core',
        characterIds: ['char_raghav'],
        fixedFacts: [
          { id: 'f_raghav', type: 'character', canonicalValue: 'Raghav', role: 'the boatman' },
          { id: 'f_river', type: 'place', canonicalValue: 'wood dock' },
          { id: 'f_breeze', type: 'weather_time', canonicalValue: 'cool breeze' },
        ],
        templateSentences: [
          {
            template: 'There was a {{f_breeze}}. {{f_raghav}} stood on the {{f_river}}.',
            factIds: ['f_breeze', 'f_raghav', 'f_river'],
          },
        ],
      },
      {
        beatId: 'b2_choice_boat',
        sceneKey: 'river',
        tier: 'core',
        characterIds: ['char_raghav'],
        fixedFacts: [{ id: 'f_cleaned', type: 'action', canonicalValue: 'swept his boat' }],
        choiceSlot: {
          slotId: 'slot_item',
          prompt: 'What colourful item did Raghav paint for his boat?',
          type: 'object',
          pool: [
            { id: 'opt_oars', label: 'blue wood oars', canonicalValue: 'blue wood oars', iconKey: 'oar' },
            { id: 'opt_lantern', label: 'warm brass lamp', canonicalValue: 'warm brass lamp', iconKey: 'lantern' },
            { id: 'opt_flag', label: 'gold silk flag', canonicalValue: 'gold silk flag', iconKey: 'flag' },
            { id: 'opt_net', label: 'neat rope net', canonicalValue: 'neat rope net', iconKey: 'net' },
            { id: 'opt_bell', label: 'small boat bell', canonicalValue: 'small boat bell', iconKey: 'bell' },
            { id: 'opt_seat', label: 'soft seat pad', canonicalValue: 'soft seat pad', iconKey: 'cushion' },
          ],
        },
        templateSentences: [
          {
            template: 'He {{f_cleaned}} and put the {{choice}} on deck.',
            factIds: ['f_cleaned', '{{choice}}'],
          },
        ],
        storytellerReaction: 'Everything looks ship-shape for a peaceful morning!',
      },
      {
        beatId: 'b3_sec1',
        sceneKey: 'river',
        tier: 'mid',
        characterIds: ['char_raghav', 'char_mohan'],
        fixedFacts: [
          { id: 'f_mohan', type: 'character', canonicalValue: 'Mohan', role: 'kind friend' },
          { id: 'f_tiffin', type: 'object', canonicalValue: 'steel lunch box' },
        ],
        templateSentences: [
          {
            template: '{{f_mohan}} walked down. He brought a warm {{f_tiffin}}.',
            factIds: ['f_mohan', 'f_tiffin'],
          },
        ],
      },
      {
        beatId: 'b4_choice_snack',
        sceneKey: 'river',
        tier: 'mid',
        characterIds: ['char_raghav'],
        fixedFacts: [{ id: 'f_shared', type: 'action', canonicalValue: 'ate a light meal' }],
        choiceSlot: {
          slotId: 'slot_snack',
          prompt: 'What did Raghav share by the water?',
          type: 'object',
          pool: [
            { id: 'opt_idli', label: 'soft rice cakes', canonicalValue: 'soft rice cakes', iconKey: 'food' },
            { id: 'opt_poha', label: 'spiced poha', canonicalValue: 'spiced poha', iconKey: 'food' },
            { id: 'opt_paratha', label: 'warm flat bread', canonicalValue: 'warm flat bread', iconKey: 'bread' },
            { id: 'opt_fruit', label: 'sweet ripe pears', canonicalValue: 'sweet ripe pears', iconKey: 'fruit' },
            { id: 'opt_upma', label: 'warm corn snack', canonicalValue: 'warm corn snack', iconKey: 'food' },
            { id: 'opt_chikki', label: 'nut sweet bars', canonicalValue: 'nut sweet bars', iconKey: 'sweet' },
          ],
        },
        templateSentences: [
          {
            template: 'He {{f_shared}}. They liked the {{choice}}.',
            factIds: ['f_shared', '{{choice}}'],
          },
        ],
        storytellerReaction: 'Good food tastes even nicer by the water!',
      },
      {
        beatId: 'b5_waves',
        sceneKey: 'river',
        tier: 'extended',
        characterIds: ['char_raghav', 'char_mohan'],
        fixedFacts: [
          { id: 'f_ducks', type: 'object', canonicalValue: 'white ducks' },
          { id: 'f_waved', type: 'action', canonicalValue: 'watched waves' },
        ],
        templateSentences: [
          {
            template: 'Both {{f_waved}} as {{f_ducks}} swam past.',
            factIds: ['f_waved', 'f_ducks'],
          },
        ],
      },
      {
        beatId: 'b6_sec2',
        sceneKey: 'river',
        tier: 'extended',
        characterIds: ['char_raghav', 'char_deepak'],
        fixedFacts: [
          { id: 'f_deepak', type: 'character', canonicalValue: 'Deepak', role: 'tea vendor' },
          { id: 'f_clay', type: 'object', canonicalValue: 'clay cups' },
        ],
        templateSentences: [
          {
            template: '{{f_deepak}} carried hot {{f_clay}} down the steps.',
            factIds: ['f_deepak', 'f_clay'],
          },
        ],
      },
      {
        beatId: 'b7_outcome',
        sceneKey: 'river',
        tier: 'core',
        characterIds: ['char_raghav'],
        fixedFacts: [
          { id: 'f_outcome', type: 'outcome', canonicalValue: 'took a smooth boat trip' },
          { id: 'f_glad', type: 'feeling', canonicalValue: 'warm and glad' },
        ],
        templateSentences: [
          {
            template: 'Soon he {{f_outcome}} and felt {{f_glad}}.',
            factIds: ['f_outcome', 'f_glad'],
          },
        ],
      },
    ],
  },

  {
    id: 'skel_market_visitor',
    locale: 'en-IN',
    title: 'Meena at the Morning Bazaar',
    theme: 'small surprises',
    sceneKey: 'bazaar',
    protagonist: { id: 'char_meena', name: 'Meena', role: 'shopkeeper' },
    secondaryCharacters: [
      { id: 'char_ananya', name: 'Ananya', role: 'cousin' },
      { id: 'char_hari', name: 'Hari', role: 'friend' },
    ],
    beats: [
      {
        beatId: 'b1_open',
        sceneKey: 'bazaar',
        tier: 'core',
        characterIds: ['char_meena'],
        fixedFacts: [
          { id: 'f_meena', type: 'character', canonicalValue: 'Meena', role: 'shop owner' },
          { id: 'f_bazaar', type: 'place', canonicalValue: 'street stall' },
          { id: 'f_sunny', type: 'weather_time', canonicalValue: 'sunny day' },
        ],
        templateSentences: [
          {
            template: 'It was a {{f_sunny}}. {{f_meena}} opened her {{f_bazaar}}.',
            factIds: ['f_sunny', 'f_meena', 'f_bazaar'],
          },
        ],
      },
      {
        beatId: 'b2_choice_fruit',
        sceneKey: 'bazaar',
        tier: 'core',
        characterIds: ['char_meena'],
        fixedFacts: [{ id: 'f_stacked', type: 'action', canonicalValue: 'set neat rows' }],
        choiceSlot: {
          slotId: 'slot_produce',
          prompt: 'What colourful item did Meena display on her front table?',
          type: 'object',
          pool: [
            { id: 'opt_mangoes', label: 'ripe mangoes', canonicalValue: 'ripe mangoes', iconKey: 'fruit' },
            { id: 'opt_plums', label: 'red sweet plums', canonicalValue: 'red sweet plums', iconKey: 'fruit' },
            { id: 'opt_bangles', label: 'glass rings', canonicalValue: 'glass rings', iconKey: 'craft' },
            { id: 'opt_spices', label: 'wood spice bowls', canonicalValue: 'wood spice bowls', iconKey: 'spice' },
            { id: 'opt_figs', label: 'fresh sweet figs', canonicalValue: 'fresh sweet figs', iconKey: 'fruit' },
            { id: 'opt_garlands', label: 'lotus garlands', canonicalValue: 'lotus garlands', iconKey: 'flower' },
          ],
        },
        templateSentences: [
          {
            template: 'She {{f_stacked}} of fresh {{choice}} on green cloth.',
            factIds: ['f_stacked', '{{choice}}'],
          },
        ],
        storytellerReaction: 'What a bright, inviting stall display!',
      },
      {
        beatId: 'b3_sec1',
        sceneKey: 'bazaar',
        tier: 'mid',
        characterIds: ['char_meena', 'char_ananya'],
        fixedFacts: [
          { id: 'f_ananya', type: 'character', canonicalValue: 'Ananya', role: 'her cousin' },
          { id: 'f_bag', type: 'object', canonicalValue: 'cloth bag' },
        ],
        templateSentences: [
          {
            template: '{{f_ananya}} paid a visit. She had a {{f_bag}}.',
            factIds: ['f_ananya', 'f_bag'],
          },
        ],
      },
      {
        beatId: 'b4_choice_drink',
        sceneKey: 'bazaar',
        tier: 'mid',
        characterIds: ['char_meena'],
        fixedFacts: [{ id: 'f_cooled', type: 'action', canonicalValue: 'had a cool drink' }],
        choiceSlot: {
          slotId: 'slot_drink',
          prompt: 'What refreshing drink did Meena pick from the cart?',
          type: 'object',
          pool: [
            { id: 'opt_lassi', label: 'sweet mango lassi', canonicalValue: 'sweet mango lassi', iconKey: 'cup' },
            { id: 'opt_coconut', label: 'cool palm milk', canonicalValue: 'cool palm milk', iconKey: 'cup' },
            { id: 'opt_nimbu', label: 'fresh lime drink', canonicalValue: 'fresh lime drink', iconKey: 'cup' },
            { id: 'opt_rose_milk', label: 'cold rose milk', canonicalValue: 'cold rose milk', iconKey: 'cup' },
            { id: 'opt_chai', label: 'warm spiced tea', canonicalValue: 'warm spiced tea', iconKey: 'tea' },
            { id: 'opt_curd', label: 'mint curd cup', canonicalValue: 'mint curd cup', iconKey: 'cup' },
          ],
        },
        templateSentences: [
          {
            template: 'She {{f_cooled}}. She drank {{choice}}.',
            factIds: ['f_cooled', '{{choice}}'],
          },
        ],
        storytellerReaction: 'That sounds so refreshing on a sunny market morning!',
      },
      {
        beatId: 'b5_umbrella',
        sceneKey: 'bazaar',
        tier: 'extended',
        characterIds: ['char_meena', 'char_ananya'],
        fixedFacts: [
          { id: 'f_umbrella', type: 'object', canonicalValue: 'wide shade tarp' },
          { id: 'f_chatted', type: 'action', canonicalValue: 'talked of home' },
        ],
        templateSentences: [
          {
            template: 'Under the {{f_umbrella}}, they {{f_chatted}}.',
            factIds: ['f_umbrella', 'f_chatted'],
          },
        ],
      },
      {
        beatId: 'b6_sec2',
        sceneKey: 'bazaar',
        tier: 'extended',
        characterIds: ['char_meena', 'char_hari'],
        fixedFacts: [
          { id: 'f_hari', type: 'character', canonicalValue: 'Hari', role: 'friend' },
          { id: 'f_note', type: 'object', canonicalValue: 'small card' },
        ],
        templateSentences: [
          {
            template: '{{f_hari}} waved from across the lane with a {{f_note}}.',
            factIds: ['f_hari', 'f_note'],
          },
        ],
      },
      {
        beatId: 'b7_outcome',
        sceneKey: 'bazaar',
        tier: 'core',
        characterIds: ['char_meena'],
        fixedFacts: [
          { id: 'f_outcome', type: 'outcome', canonicalValue: 'walked home with a smile' },
          { id: 'f_cheerful', type: 'feeling', canonicalValue: 'bright and glad' },
        ],
        templateSentences: [
          {
            template: 'At noon, she {{f_outcome}}. She felt {{f_cheerful}}.',
            factIds: ['f_outcome', 'f_cheerful'],
          },
        ],
      },
    ],
  },

  {
    id: 'skel_kite_terrace',
    locale: 'en-IN',
    title: 'Arvind and the Breeze on the Roof',
    theme: 'weather',
    sceneKey: 'terrace',
    protagonist: { id: 'char_arvind', name: 'Arvind', role: 'kite maker' },
    secondaryCharacters: [
      { id: 'char_kavya', name: 'Kavya', role: 'grandchild' },
      { id: 'char_mohan', name: 'Mohan', role: 'friend' },
    ],
    beats: [
      {
        beatId: 'b1_open',
        sceneKey: 'terrace',
        tier: 'core',
        characterIds: ['char_arvind'],
        fixedFacts: [
          { id: 'f_arvind', type: 'character', canonicalValue: 'Arvind', role: 'kite maker' },
          { id: 'f_terrace', type: 'place', canonicalValue: 'flat roof' },
          { id: 'f_breeze', type: 'weather_time', canonicalValue: 'cool wind' },
        ],
        templateSentences: [
          {
            template: 'A {{f_breeze}} blew. {{f_arvind}} stood on the {{f_terrace}}.',
            factIds: ['f_breeze', 'f_arvind', 'f_terrace'],
          },
        ],
      },
      {
        beatId: 'b2_choice_kite',
        sceneKey: 'terrace',
        tier: 'core',
        characterIds: ['char_arvind'],
        fixedFacts: [{ id: 'f_built', type: 'action', canonicalValue: 'made a bright kite' }],
        choiceSlot: {
          slotId: 'slot_kite',
          prompt: 'Which design did Arvind paint on the kite?',
          type: 'object',
          pool: [
            { id: 'opt_sun', label: 'gold sun face', canonicalValue: 'gold sun face', iconKey: 'sun' },
            { id: 'opt_star', label: 'blue wing star', canonicalValue: 'blue wing star', iconKey: 'star' },
            { id: 'opt_peacock', label: 'green leaf tail', canonicalValue: 'green leaf tail', iconKey: 'leaf' },
            { id: 'opt_rainbow', label: 'five bright stripes', canonicalValue: 'five bright stripes', iconKey: 'kite' },
            { id: 'opt_moon', label: 'white half moon', canonicalValue: 'white half moon', iconKey: 'moon' },
            { id: 'opt_lotus', label: 'pink lotus bud', canonicalValue: 'pink lotus bud', iconKey: 'flower' },
          ],
        },
        templateSentences: [
          {
            template: 'He {{f_built}} with a {{choice}}.',
            factIds: ['f_built', '{{choice}}'],
          },
        ],
        storytellerReaction: 'That kite is going to look splendid in the sky!',
      },
      {
        beatId: 'b3_sec1',
        sceneKey: 'terrace',
        tier: 'mid',
        characterIds: ['char_arvind', 'char_kavya'],
        fixedFacts: [
          { id: 'f_kavya', type: 'character', canonicalValue: 'Kavya', role: 'grandchild' },
          { id: 'f_spool', type: 'object', canonicalValue: 'wood thread spool' },
        ],
        templateSentences: [
          {
            template: '{{f_kavya}} held the {{f_spool}} with both hands.',
            factIds: ['f_kavya', 'f_spool'],
          },
        ],
      },
      {
        beatId: 'b4_choice_snack',
        sceneKey: 'terrace',
        tier: 'mid',
        characterIds: ['char_arvind'],
        fixedFacts: [{ id: 'f_ate', type: 'action', canonicalValue: 'ate sweet bites' }],
        choiceSlot: {
          slotId: 'slot_treat',
          prompt: 'Which festive treat did Arvind pass around on the roof?',
          type: 'object',
          pool: [
            { id: 'opt_til', label: 'sweet til balls', canonicalValue: 'sweet til balls', iconKey: 'sweet' },
            { id: 'opt_oranges', label: 'ripe gold fruits', canonicalValue: 'ripe gold fruits', iconKey: 'fruit' },
            { id: 'opt_murukku', label: 'crisp rice rings', canonicalValue: 'crisp rice rings', iconKey: 'cookie' },
            { id: 'opt_peanuts', label: 'warm spiced nuts', canonicalValue: 'warm spiced nuts', iconKey: 'food' },
            { id: 'opt_dates', label: 'soft sweet dates', canonicalValue: 'soft sweet dates', iconKey: 'fruit' },
            { id: 'opt_cakes', label: 'warm corn cakes', canonicalValue: 'warm corn cakes', iconKey: 'bread' },
          ],
        },
        templateSentences: [
          {
            template: 'Soon he {{f_ate}}. He liked the {{choice}}.',
            factIds: ['f_ate', '{{choice}}'],
          },
        ],
        storytellerReaction: 'Roof snacks always taste extra special!',
      },
      {
        beatId: 'b5_clouds',
        sceneKey: 'terrace',
        tier: 'extended',
        characterIds: ['char_arvind', 'char_kavya'],
        fixedFacts: [
          { id: 'f_clouds', type: 'object', canonicalValue: 'soft white clouds' },
          { id: 'f_laughed', type: 'action', canonicalValue: 'cheered aloud' },
        ],
        templateSentences: [
          {
            template: 'They {{f_laughed}} as the kite flew near {{f_clouds}}.',
            factIds: ['f_laughed', 'f_clouds'],
          },
        ],
      },
      {
        beatId: 'b6_sec2',
        sceneKey: 'terrace',
        tier: 'extended',
        characterIds: ['char_arvind', 'char_mohan'],
        fixedFacts: [
          { id: 'f_mohan', type: 'character', canonicalValue: 'Mohan', role: 'friend' },
          { id: 'f_clapped', type: 'action', canonicalValue: 'clapped next door' },
        ],
        templateSentences: [
          {
            template: '{{f_mohan}} smiled and {{f_clapped}}.',
            factIds: ['f_mohan', 'f_clapped'],
          },
        ],
      },
      {
        beatId: 'b7_outcome',
        sceneKey: 'terrace',
        tier: 'core',
        characterIds: ['char_arvind'],
        fixedFacts: [
          { id: 'f_outcome', type: 'outcome', canonicalValue: 'watched the pink sky' },
          { id: 'f_joy', type: 'feeling', canonicalValue: 'calm and proud' },
        ],
        templateSentences: [
          {
            template: 'At dusk, he {{f_outcome}}. He felt {{f_joy}}.',
            factIds: ['f_outcome', 'f_joy'],
          },
        ],
      },
    ],
  },

  {
    id: 'skel_monsoon_kitchen',
    locale: 'en-IN',
    title: 'Asha and the Monsoon Tea',
    theme: 'weather',
    sceneKey: 'kitchen',
    protagonist: { id: 'char_asha', name: 'Asha', role: 'grandma' },
    secondaryCharacters: [
      { id: 'char_deepak', name: 'Deepak', role: 'son' },
      { id: 'char_savitri', name: 'Savitri', role: 'friend' },
    ],
    beats: [
      {
        beatId: 'b1_open',
        sceneKey: 'kitchen',
        tier: 'core',
        characterIds: ['char_asha'],
        fixedFacts: [
          { id: 'f_asha', type: 'character', canonicalValue: 'Asha', role: 'grandma' },
          { id: 'f_kitchen', type: 'place', canonicalValue: 'warm cook room' },
          { id: 'f_rain', type: 'weather_time', canonicalValue: 'soft rain' },
        ],
        templateSentences: [
          {
            template: 'A {{f_rain}} fell outside. {{f_asha}} stood in her {{f_kitchen}}.',
            factIds: ['f_rain', 'f_asha', 'f_kitchen'],
          },
        ],
      },
      {
        beatId: 'b2_choice_tea',
        sceneKey: 'kitchen',
        tier: 'core',
        characterIds: ['char_asha'],
        fixedFacts: [{ id: 'f_brewed', type: 'action', canonicalValue: 'made warm tea' }],
        choiceSlot: {
          slotId: 'slot_spice',
          prompt: 'Which fragrant spice did Asha add to the teapot?',
          type: 'object',
          pool: [
            { id: 'opt_ginger', label: 'fresh root spice', canonicalValue: 'fresh root spice', iconKey: 'spice' },
            { id: 'opt_pods', label: 'green sweet pods', canonicalValue: 'green sweet pods', iconKey: 'spice' },
            { id: 'opt_grass', label: 'sweet lemon grass', canonicalValue: 'sweet lemon grass', iconKey: 'leaf' },
            { id: 'opt_bark', label: 'warm sweet bark', canonicalValue: 'warm sweet bark', iconKey: 'spice' },
            { id: 'opt_tulsi', label: 'green tulsi leaves', canonicalValue: 'green tulsi leaves', iconKey: 'leaf' },
            { id: 'opt_cloves', label: 'brown whole cloves', canonicalValue: 'brown whole cloves', iconKey: 'spice' },
          ],
        },
        templateSentences: [
          {
            template: 'She {{f_brewed}}. She used {{choice}}.',
            factIds: ['f_brewed', '{{choice}}'],
          },
        ],
        storytellerReaction: 'Nothing beats rainy-day chai with that aroma!',
      },
      {
        beatId: 'b3_sec1',
        sceneKey: 'kitchen',
        tier: 'mid',
        characterIds: ['char_asha', 'char_deepak'],
        fixedFacts: [
          { id: 'f_deepak', type: 'character', canonicalValue: 'Deepak', role: 'her son' },
          { id: 'f_plate', type: 'object', canonicalValue: 'steel snack plate' },
        ],
        templateSentences: [
          {
            template: '{{f_deepak}} placed a {{f_plate}} beside the kettle.',
            factIds: ['f_deepak', 'f_plate'],
          },
        ],
      },
      {
        beatId: 'b4_choice_snack',
        sceneKey: 'kitchen',
        tier: 'mid',
        characterIds: ['char_asha'],
        fixedFacts: [{ id: 'f_served', type: 'action', canonicalValue: 'cooked warm bites' }],
        choiceSlot: {
          slotId: 'slot_snack',
          prompt: 'What rainy-day snack did Asha serve on the tray?',
          type: 'object',
          pool: [
            { id: 'opt_pakora', label: 'crisp fried puffs', canonicalValue: 'crisp fried puffs', iconKey: 'food' },
            { id: 'opt_samosa', label: 'warm spiced pies', canonicalValue: 'warm spiced pies', iconKey: 'food' },
            { id: 'opt_corn', label: 'roast sweet corn', canonicalValue: 'roast sweet corn', iconKey: 'food' },
            { id: 'opt_toast', label: 'warm brown toast', canonicalValue: 'warm brown toast', iconKey: 'bread' },
            { id: 'opt_vada', label: 'hot lentil rings', canonicalValue: 'hot lentil rings', iconKey: 'food' },
            { id: 'opt_khakhra', label: 'thin wheat crisps', canonicalValue: 'thin wheat crisps', iconKey: 'cookie' },
          ],
        },
        templateSentences: [
          {
            template: 'She {{f_served}}. They ate {{choice}}.',
            factIds: ['f_served', '{{choice}}'],
          },
        ],
        storytellerReaction: 'Warm and crunchy — just right for monsoon weather!',
      },
      {
        beatId: 'b5_radio',
        sceneKey: 'kitchen',
        tier: 'extended',
        characterIds: ['char_asha', 'char_deepak'],
        fixedFacts: [
          { id: 'f_songs', type: 'object', canonicalValue: 'old folk tunes' },
          { id: 'f_listened', type: 'action', canonicalValue: 'heard soft songs' },
        ],
        templateSentences: [
          {
            template: 'Both {{f_listened}} with {{f_songs}} playing.',
            factIds: ['f_listened', 'f_songs'],
          },
        ],
      },
      {
        beatId: 'b6_sec2',
        sceneKey: 'kitchen',
        tier: 'extended',
        characterIds: ['char_asha', 'char_savitri'],
        fixedFacts: [
          { id: 'f_savitri', type: 'character', canonicalValue: 'Savitri', role: 'friend' },
          { id: 'f_umbrella', type: 'object', canonicalValue: 'gold rain shade' },
        ],
        templateSentences: [
          {
            template: '{{f_savitri}} stepped in. She closed her {{f_umbrella}}.',
            factIds: ['f_savitri', 'f_umbrella'],
          },
        ],
      },
      {
        beatId: 'b7_outcome',
        sceneKey: 'kitchen',
        tier: 'core',
        characterIds: ['char_asha'],
        fixedFacts: [
          { id: 'f_outcome', type: 'outcome', canonicalValue: 'had a cozy chat' },
          { id: 'f_content', type: 'feeling', canonicalValue: 'warm and glad' },
        ],
        templateSentences: [
          {
            template: 'Everyone {{f_outcome}}. She felt {{f_content}}.',
            factIds: ['f_outcome', 'f_content'],
          },
        ],
      },
    ],
  },

  {
    id: 'skel_potter_diyas',
    locale: 'en-IN',
    title: 'Kavya and the Painted Lamps',
    theme: 'crafts',
    sceneKey: 'courtyard',
    protagonist: { id: 'char_kavya', name: 'Kavya', role: 'potter' },
    secondaryCharacters: [
      { id: 'char_hari', name: 'Hari', role: 'friend' },
      { id: 'char_meena', name: 'Meena', role: 'sister' },
    ],
    beats: [
      {
        beatId: 'b1_open',
        sceneKey: 'courtyard',
        tier: 'core',
        characterIds: ['char_kavya'],
        fixedFacts: [
          { id: 'f_kavya', type: 'character', canonicalValue: 'Kavya', role: 'the potter' },
          { id: 'f_yard', type: 'place', canonicalValue: 'stone work yard' },
          { id: 'f_eve', type: 'weather_time', canonicalValue: 'clear dusk' },
        ],
        templateSentences: [
          {
            template: 'At {{f_eve}}, {{f_kavya}} set clay pots across her {{f_yard}}.',
            factIds: ['f_eve', 'f_kavya', 'f_yard'],
          },
        ],
      },
      {
        beatId: 'b2_choice_paint',
        sceneKey: 'courtyard',
        tier: 'core',
        characterIds: ['char_kavya'],
        fixedFacts: [{ id: 'f_painted', type: 'action', canonicalValue: 'drew small dots' }],
        choiceSlot: {
          slotId: 'slot_craft',
          prompt: 'Which craft item did Kavya paint first?',
          type: 'object',
          pool: [
            { id: 'opt_diyas', label: 'small clay lamps', canonicalValue: 'small clay lamps', iconKey: 'lamp' },
            { id: 'opt_bowls', label: 'round clay bowls', canonicalValue: 'round clay bowls', iconKey: 'craft' },
            { id: 'opt_cups', label: 'small tea cups', canonicalValue: 'small tea cups', iconKey: 'cup' },
            { id: 'opt_bells', label: 'round clay bells', canonicalValue: 'round clay bells', iconKey: 'bell' },
            { id: 'opt_planters', label: 'tall herb pots', canonicalValue: 'tall herb pots', iconKey: 'flower' },
            { id: 'opt_trays', label: 'flat clay trays', canonicalValue: 'flat clay trays', iconKey: 'craft' },
          ],
        },
        templateSentences: [
          {
            template: 'She {{f_painted}} onto neat {{choice}}.',
            factIds: ['f_painted', '{{choice}}'],
          },
        ],
        storytellerReaction: 'Those hand-painted pieces look full of care!',
      },
      {
        beatId: 'b3_sec1',
        sceneKey: 'courtyard',
        tier: 'mid',
        characterIds: ['char_kavya', 'char_hari'],
        fixedFacts: [
          { id: 'f_hari', type: 'character', canonicalValue: 'Hari', role: 'her friend' },
          { id: 'f_brush', type: 'object', canonicalValue: 'fine bamboo brush' },
        ],
        templateSentences: [
          {
            template: '{{f_hari}} gave her a clean {{f_brush}}.',
            factIds: ['f_hari', 'f_brush'],
          },
        ],
      },
      {
        beatId: 'b4_choice_color',
        sceneKey: 'courtyard',
        tier: 'mid',
        characterIds: ['char_kavya'],
        fixedFacts: [{ id: 'f_dipped', type: 'action', canonicalValue: 'painted bright rims' }],
        choiceSlot: {
          slotId: 'slot_shade',
          prompt: 'Which colour trim did Kavya choose for the rims?',
          type: 'object',
          pool: [
            { id: 'opt_gold', label: 'warm gold paint', canonicalValue: 'warm gold paint', iconKey: 'sun' },
            { id: 'opt_teal', label: 'sky blue paint', canonicalValue: 'sky blue paint', iconKey: 'craft' },
            { id: 'opt_red', label: 'warm brick red', canonicalValue: 'warm brick red', iconKey: 'craft' },
            { id: 'opt_leaf', label: 'fresh leaf green', canonicalValue: 'fresh leaf green', iconKey: 'leaf' },
            { id: 'opt_ivory', label: 'chalk white swirls', canonicalValue: 'chalk white swirls', iconKey: 'star' },
            { id: 'opt_coral', label: 'soft pink bands', canonicalValue: 'soft pink bands', iconKey: 'sun' },
          ],
        },
        templateSentences: [
          {
            template: 'She {{f_dipped}} with {{choice}}.',
            factIds: ['f_dipped', '{{choice}}'],
          },
        ],
        storytellerReaction: 'What an eye for bright, warm colour!',
      },
      {
        beatId: 'b5_drying',
        sceneKey: 'courtyard',
        tier: 'extended',
        characterIds: ['char_kavya', 'char_hari'],
        fixedFacts: [
          { id: 'f_steps', type: 'place', canonicalValue: 'sunny stone steps' },
          { id: 'f_lined', type: 'action', canonicalValue: 'set rows cleanly' },
        ],
        templateSentences: [
          {
            template: 'Both {{f_lined}} along the {{f_steps}} to dry.',
            factIds: ['f_lined', 'f_steps'],
          },
        ],
      },
      {
        beatId: 'b6_sec2',
        sceneKey: 'courtyard',
        tier: 'extended',
        characterIds: ['char_kavya', 'char_meena'],
        fixedFacts: [
          { id: 'f_meena', type: 'character', canonicalValue: 'Meena', role: 'her sister' },
          { id: 'f_wicks', type: 'object', canonicalValue: 'soft cloth wicks' },
        ],
        templateSentences: [
          {
            template: '{{f_meena}} brought fresh {{f_wicks}} in a jar.',
            factIds: ['f_meena', 'f_wicks'],
          },
        ],
      },
      {
        beatId: 'b7_outcome',
        sceneKey: 'courtyard',
        tier: 'core',
        characterIds: ['char_kavya'],
        fixedFacts: [
          { id: 'f_outcome', type: 'outcome', canonicalValue: 'lit a warm porch glow' },
          { id: 'f_proud', type: 'feeling', canonicalValue: 'glad and proud' },
        ],
        templateSentences: [
          {
            template: 'At night, she {{f_outcome}}. She felt {{f_proud}}.',
            factIds: ['f_outcome', 'f_proud'],
          },
        ],
      },
    ],
  },

  {
    id: 'skel_postman_parcel',
    locale: 'en-IN',
    title: 'Mohan and the Gift Parcel',
    theme: 'celebrations',
    sceneKey: 'postoffice',
    protagonist: { id: 'char_mohan', name: 'Mohan', role: 'postman' },
    secondaryCharacters: [
      { id: 'char_asha', name: 'Asha', role: 'friend' },
      { id: 'char_arvind', name: 'Arvind', role: 'friend' },
    ],
    beats: [
      {
        beatId: 'b1_open',
        sceneKey: 'postoffice',
        tier: 'core',
        characterIds: ['char_mohan'],
        fixedFacts: [
          { id: 'f_mohan', type: 'character', canonicalValue: 'Mohan', role: 'mail carrier' },
          { id: 'f_lane', type: 'place', canonicalValue: 'oak lane' },
          { id: 'f_morn', type: 'weather_time', canonicalValue: 'bright day' },
        ],
        templateSentences: [
          {
            template: 'On a {{f_morn}}, {{f_mohan}} rode his bike down {{f_lane}}.',
            factIds: ['f_morn', 'f_mohan', 'f_lane'],
          },
        ],
      },
      {
        beatId: 'b2_choice_parcel',
        sceneKey: 'postoffice',
        tier: 'core',
        characterIds: ['char_mohan'],
        fixedFacts: [{ id: 'f_carried', type: 'action', canonicalValue: 'held a neat box' }],
        choiceSlot: {
          slotId: 'slot_parcel',
          prompt: 'What special gift was packed inside the parcel?',
          type: 'object',
          pool: [
            { id: 'opt_shawl', label: 'soft wool shawl', canonicalValue: 'soft wool shawl', iconKey: 'cloth' },
            { id: 'opt_album', label: 'red photo book', canonicalValue: 'red photo book', iconKey: 'book' },
            { id: 'opt_tin', label: 'sweet spice jar', canonicalValue: 'sweet spice jar', iconKey: 'food' },
            { id: 'opt_scarf', label: 'silk blue scarf', canonicalValue: 'silk blue scarf', iconKey: 'ribbon' },
            { id: 'opt_clock', label: 'brass desk clock', canonicalValue: 'brass desk clock', iconKey: 'craft' },
            { id: 'opt_music', label: 'wood reed flute', canonicalValue: 'wood reed flute', iconKey: 'music' },
          ],
        },
        templateSentences: [
          {
            template: 'He {{f_carried}}. Inside sat a {{choice}}.',
            factIds: ['f_carried', '{{choice}}'],
          },
        ],
        storytellerReaction: 'Delivering happy surprises is the nicest morning job!',
      },
      {
        beatId: 'b3_sec1',
        sceneKey: 'postoffice',
        tier: 'mid',
        characterIds: ['char_mohan', 'char_asha'],
        fixedFacts: [
          { id: 'f_asha', type: 'character', canonicalValue: 'Asha', role: 'home owner' },
          { id: 'f_gate', type: 'place', canonicalValue: 'blue wood gate' },
        ],
        templateSentences: [
          {
            template: '{{f_asha}} opened the {{f_gate}} with a bright wave.',
            factIds: ['f_asha', 'f_gate'],
          },
        ],
      },
      {
        beatId: 'b4_choice_thanks',
        sceneKey: 'postoffice',
        tier: 'mid',
        characterIds: ['char_mohan'],
        fixedFacts: [{ id: 'f_received', type: 'action', canonicalValue: 'got a kind gift' }],
        choiceSlot: {
          slotId: 'slot_gift',
          prompt: 'What kind treat did the household give Mohan for the road?',
          type: 'object',
          pool: [
            { id: 'opt_barfi', label: 'two sweet cakes', canonicalValue: 'two sweet cakes', iconKey: 'sweet' },
            { id: 'opt_juice', label: 'cool fruit drink', canonicalValue: 'cool fruit drink', iconKey: 'cup' },
            { id: 'opt_apple', label: 'crisp red pear', canonicalValue: 'crisp red pear', iconKey: 'fruit' },
            { id: 'opt_flower', label: 'white bloom strand', canonicalValue: 'white bloom strand', iconKey: 'flower' },
            { id: 'opt_biscuit', label: 'warm tea crisp', canonicalValue: 'warm tea crisp', iconKey: 'cookie' },
            { id: 'opt_water', label: 'cool clay drink', canonicalValue: 'cool clay drink', iconKey: 'cup' },
          ],
        },
        templateSentences: [
          {
            template: 'He {{f_received}}. She gave him {{choice}}.',
            factIds: ['f_received', '{{choice}}'],
          },
        ],
        storytellerReaction: 'Small kindnesses make any ride feel light!',
      },
      {
        beatId: 'b5_letters',
        sceneKey: 'postoffice',
        tier: 'extended',
        characterIds: ['char_mohan', 'char_asha'],
        fixedFacts: [
          { id: 'f_stamps', type: 'object', canonicalValue: 'bright post stamps' },
          { id: 'f_admired', type: 'action', canonicalValue: 'checked the note' },
        ],
        templateSentences: [
          {
            template: 'They {{f_admired}}. It had {{f_stamps}}.',
            factIds: ['f_admired', 'f_stamps'],
          },
        ],
      },
      {
        beatId: 'b6_sec2',
        sceneKey: 'postoffice',
        tier: 'extended',
        characterIds: ['char_mohan', 'char_arvind'],
        fixedFacts: [
          { id: 'f_arvind', type: 'character', canonicalValue: 'Arvind', role: 'friend' },
          { id: 'f_greeting', type: 'action', canonicalValue: 'called out a hello' },
        ],
        templateSentences: [
          {
            template: '{{f_arvind}} leaned over the rail and {{f_greeting}}.',
            factIds: ['f_arvind', 'f_greeting'],
          },
        ],
      },
      {
        beatId: 'b7_outcome',
        sceneKey: 'postoffice',
        tier: 'core',
        characterIds: ['char_mohan'],
        fixedFacts: [
          { id: 'f_outcome', type: 'outcome', canonicalValue: 'sent out all mail soon' },
          { id: 'f_cheerful', type: 'feeling', canonicalValue: 'glad and calm' },
        ],
        templateSentences: [
          {
            template: 'By noon, he {{f_outcome}}. He felt {{f_cheerful}}.',
            factIds: ['f_outcome', 'f_cheerful'],
          },
        ],
      },
    ],
  },

  {
    id: 'skel_mango_grove',
    locale: 'en-IN',
    title: 'Ananya in the Mango Grove',
    theme: 'animals',
    sceneKey: 'grove',
    protagonist: { id: 'char_ananya', name: 'Ananya', role: 'teacher' },
    secondaryCharacters: [
      { id: 'char_raghav', name: 'Raghav', role: 'uncle' },
      { id: 'char_kavya', name: 'Kavya', role: 'niece' },
    ],
    beats: [
      {
        beatId: 'b1_open',
        sceneKey: 'grove',
        tier: 'core',
        characterIds: ['char_ananya'],
        fixedFacts: [
          { id: 'f_ananya', type: 'character', canonicalValue: 'Ananya', role: 'teacher' },
          { id: 'f_grove', type: 'place', canonicalValue: 'mango grove' },
          { id: 'f_morning', type: 'weather_time', canonicalValue: 'dawn light' },
        ],
        templateSentences: [
          {
            template: 'In {{f_morning}}, {{f_ananya}} walked through the {{f_grove}}.',
            factIds: ['f_morning', 'f_ananya', 'f_grove'],
          },
        ],
      },
      {
        beatId: 'b2_choice_sound',
        sceneKey: 'grove',
        tier: 'core',
        characterIds: ['char_ananya'],
        fixedFacts: [{ id: 'f_heard', type: 'action', canonicalValue: 'paused under tall trees' }],
        choiceSlot: {
          slotId: 'slot_animal',
          prompt: 'Which friendly creature did Ananya spot in the orchard?',
          type: 'object',
          pool: [
            { id: 'opt_koel', label: 'black song bird', canonicalValue: 'black song bird', iconKey: 'bird' },
            { id: 'opt_peacock', label: 'blue peacock', canonicalValue: 'blue peacock', iconKey: 'bird' },
            { id: 'opt_squirrel', label: 'gray palm squirrel', canonicalValue: 'gray palm squirrel', iconKey: 'animal' },
            { id: 'opt_moth', label: 'gold wing moth', canonicalValue: 'gold wing moth', iconKey: 'butterfly' },
            { id: 'opt_deer', label: 'small brown deer', canonicalValue: 'small brown deer', iconKey: 'animal' },
            { id: 'opt_parrots', label: 'two green birds', canonicalValue: 'two green birds', iconKey: 'bird' },
          ],
        },
        templateSentences: [
          {
            template: 'She {{f_heard}} and saw a {{choice}}.',
            factIds: ['f_heard', '{{choice}}'],
          },
        ],
        storytellerReaction: 'What a peaceful sight among the mango leaves!',
      },
      {
        beatId: 'b3_sec1',
        sceneKey: 'grove',
        tier: 'mid',
        characterIds: ['char_ananya', 'char_raghav'],
        fixedFacts: [
          { id: 'f_raghav', type: 'character', canonicalValue: 'Raghav', role: 'her uncle' },
          { id: 'f_basket', type: 'object', canonicalValue: 'cane fruit pail' },
        ],
        templateSentences: [
          {
            template: '{{f_raghav}} walked up. He held a {{f_basket}}.',
            factIds: ['f_raghav', 'f_basket'],
          },
        ],
      },
      {
        beatId: 'b4_choice_pick',
        sceneKey: 'grove',
        tier: 'mid',
        characterIds: ['char_ananya'],
        fixedFacts: [{ id: 'f_gathered', type: 'action', canonicalValue: 'picked up gifts' }],
        choiceSlot: {
          slotId: 'slot_treasure',
          prompt: 'What did Ananya gather in her satchel?',
          type: 'object',
          pool: [
            { id: 'opt_mangoes', label: 'ripe gold fruits', canonicalValue: 'ripe gold fruits', iconKey: 'fruit' },
            { id: 'opt_feathers', label: 'bright green plumes', canonicalValue: 'bright green plumes', iconKey: 'leaf' },
            { id: 'opt_flowers', label: 'white neem blooms', canonicalValue: 'white neem blooms', iconKey: 'flower' },
            { id: 'opt_pebbles', label: 'smooth creek stones', canonicalValue: 'smooth creek stones', iconKey: 'craft' },
            { id: 'opt_figs', label: 'sweet ripe figs', canonicalValue: 'sweet ripe figs', iconKey: 'fruit' },
            { id: 'opt_leaves', label: 'green palm leaves', canonicalValue: 'green palm leaves', iconKey: 'leaf' },
          ],
        },
        templateSentences: [
          {
            template: 'She {{f_gathered}}. She kept {{choice}}.',
            factIds: ['f_gathered', '{{choice}}'],
          },
        ],
        storytellerReaction: 'Those will bring the orchard beauty indoors!',
      },
      {
        beatId: 'b5_mat',
        sceneKey: 'grove',
        tier: 'extended',
        characterIds: ['char_ananya', 'char_raghav'],
        fixedFacts: [
          { id: 'f_mat', type: 'object', canonicalValue: 'woven reed mat' },
          { id: 'f_talked', type: 'action', canonicalValue: 'told old tales' },
        ],
        templateSentences: [
          {
            template: 'Seated on a {{f_mat}}, they {{f_talked}}.',
            factIds: ['f_mat', 'f_talked'],
          },
        ],
      },
      {
        beatId: 'b6_sec2',
        sceneKey: 'grove',
        tier: 'extended',
        characterIds: ['char_ananya', 'char_kavya'],
        fixedFacts: [
          { id: 'f_kavya', type: 'character', canonicalValue: 'Kavya', role: 'her niece' },
          { id: 'f_sketched', type: 'action', canonicalValue: 'drew a leaf sketch' },
        ],
        templateSentences: [
          {
            template: '{{f_kavya}} sat close by and {{f_sketched}}.',
            factIds: ['f_kavya', 'f_sketched'],
          },
        ],
      },
      {
        beatId: 'b7_outcome',
        sceneKey: 'grove',
        tier: 'core',
        characterIds: ['char_ananya'],
        fixedFacts: [
          { id: 'f_outcome', type: 'outcome', canonicalValue: 'shared sweet slices at home' },
          { id: 'f_calm', type: 'feeling', canonicalValue: 'fresh and glad' },
        ],
        templateSentences: [
          {
            template: 'Back home, she {{f_outcome}} and felt {{f_calm}}.',
            factIds: ['f_outcome', 'f_calm'],
          },
        ],
      },
    ],
  },

  {
    id: 'skel_library_bookmark',
    locale: 'en-IN',
    title: 'Deepak and the Silk Bookmark',
    theme: 'friends',
    sceneKey: 'library',
    protagonist: { id: 'char_deepak', name: 'Deepak', role: 'bookbinder' },
    secondaryCharacters: [
      { id: 'char_meena', name: 'Meena', role: 'reader' },
      { id: 'char_ramesh', name: 'Ramesh', role: 'friend' },
    ],
    beats: [
      {
        beatId: 'b1_open',
        sceneKey: 'library',
        tier: 'core',
        characterIds: ['char_deepak'],
        fixedFacts: [
          { id: 'f_deepak', type: 'character', canonicalValue: 'Deepak', role: 'book keeper' },
          { id: 'f_room', type: 'place', canonicalValue: 'quiet book room' },
          { id: 'f_afternoon', type: 'weather_time', canonicalValue: 'warm noon' },
        ],
        templateSentences: [
          {
            template: 'At {{f_afternoon}}, {{f_deepak}} fixed shelves in the {{f_room}}.',
            factIds: ['f_afternoon', 'f_deepak', 'f_room'],
          },
        ],
      },
      {
        beatId: 'b2_choice_book',
        sceneKey: 'library',
        tier: 'core',
        characterIds: ['char_deepak'],
        fixedFacts: [{ id: 'f_mended', type: 'action', canonicalValue: 'opened a fine book' }],
        choiceSlot: {
          slotId: 'slot_book',
          prompt: 'Which kind of book was Deepak mending today?',
          type: 'object',
          pool: [
            { id: 'opt_poems', label: 'green verse book', canonicalValue: 'green verse book', iconKey: 'book' },
            { id: 'opt_recipes', label: 'hand cook book', canonicalValue: 'hand cook book', iconKey: 'book' },
            { id: 'opt_birds', label: 'wild bird guide', canonicalValue: 'wild bird guide', iconKey: 'bird' },
            { id: 'opt_folktales', label: 'old folk tales book', canonicalValue: 'old folk tales book', iconKey: 'book' },
            { id: 'opt_gardens', label: 'yard bloom guide', canonicalValue: 'yard bloom guide', iconKey: 'flower' },
            { id: 'opt_music', label: 'old song book', canonicalValue: 'old song book', iconKey: 'music' },
          ],
        },
        templateSentences: [
          {
            template: 'He {{f_mended}}. It was a {{choice}}.',
            factIds: ['f_mended', '{{choice}}'],
          },
        ],
        storytellerReaction: 'Taking care of beloved books feels like caring for old friends!',
      },
      {
        beatId: 'b3_sec1',
        sceneKey: 'library',
        tier: 'mid',
        characterIds: ['char_deepak', 'char_meena'],
        fixedFacts: [
          { id: 'f_meena', type: 'character', canonicalValue: 'Meena', role: 'club friend' },
          { id: 'f_glasses', type: 'object', canonicalValue: 'gold glasses' },
        ],
        templateSentences: [
          {
            template: '{{f_meena}} sat beside the desk wearing her {{f_glasses}}.',
            factIds: ['f_meena', 'f_glasses'],
          },
        ],
      },
      {
        beatId: 'b4_choice_marker',
        sceneKey: 'library',
        tier: 'mid',
        characterIds: ['char_deepak'],
        fixedFacts: [{ id: 'f_tucked', type: 'action', canonicalValue: 'tucked a page mark' }],
        choiceSlot: {
          slotId: 'slot_bookmark',
          prompt: 'What pretty bookmark did Deepak place inside the pages?',
          type: 'object',
          pool: [
            { id: 'opt_peacock', label: 'blue bird plume', canonicalValue: 'blue bird plume', iconKey: 'leaf' },
            { id: 'opt_ribbon', label: 'gold silk band', canonicalValue: 'gold silk band', iconKey: 'ribbon' },
            { id: 'opt_petal', label: 'pressed pink leaf', canonicalValue: 'pressed pink leaf', iconKey: 'flower' },
            { id: 'opt_card', label: 'sewn cloth card', canonicalValue: 'sewn cloth card', iconKey: 'card' },
            { id: 'opt_brass', label: 'thin brass leaf', canonicalValue: 'thin brass leaf', iconKey: 'leaf' },
            { id: 'opt_tassel', label: 'bright yarn cord', canonicalValue: 'bright yarn cord', iconKey: 'ribbon' },
          ],
        },
        templateSentences: [
          {
            template: 'He {{f_tucked}}. It was a {{choice}}.',
            factIds: ['f_tucked', '{{choice}}'],
          },
        ],
        storytellerReaction: 'Now the next reader will find such a thoughtful bookmark!',
      },
      {
        beatId: 'b5_window',
        sceneKey: 'library',
        tier: 'extended',
        characterIds: ['char_deepak', 'char_meena'],
        fixedFacts: [
          { id: 'f_desk', type: 'place', canonicalValue: 'teak desk' },
          { id: 'f_read', type: 'action', canonicalValue: 'read two lines aloud' },
        ],
        templateSentences: [
          {
            template: 'Across the {{f_desk}}, they {{f_read}}.',
            factIds: ['f_desk', 'f_read'],
          },
        ],
      },
      {
        beatId: 'b6_sec2',
        sceneKey: 'library',
        tier: 'extended',
        characterIds: ['char_deepak', 'char_ramesh'],
        fixedFacts: [
          { id: 'f_ramesh', type: 'character', canonicalValue: 'Ramesh', role: 'friend' },
          { id: 'f_tea', type: 'object', canonicalValue: 'two warm cups' },
        ],
        templateSentences: [
          {
            template: '{{f_ramesh}} brought {{f_tea}} before dusk.',
            factIds: ['f_ramesh', 'f_tea'],
          },
        ],
      },
      {
        beatId: 'b7_outcome',
        sceneKey: 'library',
        tier: 'core',
        characterIds: ['char_deepak'],
        fixedFacts: [
          { id: 'f_outcome', type: 'outcome', canonicalValue: 'set the book on display' },
          { id: 'f_happy', type: 'feeling', canonicalValue: 'calm and glad' },
        ],
        templateSentences: [
          {
            template: 'Next, he {{f_outcome}}. He felt {{f_happy}}.',
            factIds: ['f_outcome', 'f_happy'],
          },
        ],
      },
    ],
  },

  {
    id: 'skel_tailor_festive',
    locale: 'en-IN',
    title: 'Ramesh and the Village Fair',
    theme: 'celebrations',
    sceneKey: 'courtyard',
    protagonist: { id: 'char_ramesh', name: 'Ramesh', role: 'tailor' },
    secondaryCharacters: [
      { id: 'char_savitri', name: 'Savitri', role: 'wife' },
      { id: 'char_deepak', name: 'Deepak', role: 'friend' },
    ],
    beats: [
      {
        beatId: 'b1_open',
        sceneKey: 'courtyard',
        tier: 'core',
        characterIds: ['char_ramesh'],
        fixedFacts: [
          { id: 'f_ramesh', type: 'character', canonicalValue: 'Ramesh', role: 'tailor' },
          { id: 'f_veranda', type: 'place', canonicalValue: 'front porch' },
          { id: 'f_festive', type: 'weather_time', canonicalValue: 'fair day' },
        ],
        templateSentences: [
          {
            template: 'It was a bright {{f_festive}}. {{f_ramesh}} worked on the {{f_veranda}}.',
            factIds: ['f_festive', 'f_ramesh', 'f_veranda'],
          },
        ],
      },
      {
        beatId: 'b2_choice_cloth',
        sceneKey: 'courtyard',
        tier: 'core',
        characterIds: ['char_ramesh'],
        fixedFacts: [{ id: 'f_stitched', type: 'action', canonicalValue: 'sewed neat hems' }],
        choiceSlot: {
          slotId: 'slot_garment',
          prompt: 'What cheerful item did Ramesh stitch for the fair?',
          type: 'object',
          pool: [
            { id: 'opt_bunting', label: 'bright door flags', canonicalValue: 'bright door flags', iconKey: 'flag' },
            { id: 'opt_kurtas', label: 'soft white shirts', canonicalValue: 'soft white shirts', iconKey: 'cloth' },
            { id: 'opt_cushion', label: 'neat couch pads', canonicalValue: 'neat couch pads', iconKey: 'cushion' },
            { id: 'opt_aprons', label: 'blue cook smocks', canonicalValue: 'blue cook smocks', iconKey: 'cloth' },
            { id: 'opt_caps', label: 'bright sun hats', canonicalValue: 'bright sun hats', iconKey: 'craft' },
            { id: 'opt_bags', label: 'sewn cloth totes', canonicalValue: 'sewn cloth totes', iconKey: 'box' },
          ],
        },
        templateSentences: [
          {
            template: 'He {{f_stitched}} onto {{choice}}.',
            factIds: ['f_stitched', '{{choice}}'],
          },
        ],
        storytellerReaction: 'That stitching looks neat enough for any festival!',
      },
      {
        beatId: 'b3_sec1',
        sceneKey: 'courtyard',
        tier: 'mid',
        characterIds: ['char_ramesh', 'char_savitri'],
        fixedFacts: [
          { id: 'f_savitri', type: 'character', canonicalValue: 'Savitri', role: 'his wife' },
          { id: 'f_garland', type: 'object', canonicalValue: 'green leaf string' },
        ],
        templateSentences: [
          {
            template: '{{f_savitri}} hung a {{f_garland}} by the door.',
            factIds: ['f_savitri', 'f_garland'],
          },
        ],
      },
      {
        beatId: 'b4_choice_music',
        sceneKey: 'courtyard',
        tier: 'mid',
        characterIds: ['char_ramesh'],
        fixedFacts: [{ id: 'f_hummed', type: 'action', canonicalValue: 'heard glad sounds' }],
        choiceSlot: {
          slotId: 'slot_music',
          prompt: 'Which joyful sound echoed down the lane?',
          type: 'object',
          pool: [
            { id: 'opt_flute', label: 'soft flute notes', canonicalValue: 'soft flute notes', iconKey: 'music' },
            { id: 'opt_bells', label: 'brass hand bells', canonicalValue: 'brass hand bells', iconKey: 'bell' },
            { id: 'opt_drum', label: 'warm drum beats', canonicalValue: 'warm drum beats', iconKey: 'music' },
            { id: 'opt_sitar', label: 'sweet string tunes', canonicalValue: 'sweet string tunes', iconKey: 'music' },
            { id: 'opt_singing', label: 'folk street songs', canonicalValue: 'folk street songs', iconKey: 'music' },
            { id: 'opt_chimes', label: 'soft door chimes', canonicalValue: 'soft door chimes', iconKey: 'bell' },
          ],
        },
        templateSentences: [
          {
            template: 'He {{f_hummed}}. He heard {{choice}}.',
            factIds: ['f_hummed', '{{choice}}'],
          },
        ],
        storytellerReaction: 'Music brings the whole street together!',
      },
      {
        beatId: 'b5_lamps',
        sceneKey: 'courtyard',
        tier: 'extended',
        characterIds: ['char_ramesh', 'char_savitri'],
        fixedFacts: [
          { id: 'f_steps', type: 'place', canonicalValue: 'clean porch steps' },
          { id: 'f_swept', type: 'action', canonicalValue: 'drew white dots' },
        ],
        templateSentences: [
          {
            template: 'On the {{f_steps}}, they {{f_swept}} with rice paste.',
            factIds: ['f_steps', 'f_swept'],
          },
        ],
      },
      {
        beatId: 'b6_sec2',
        sceneKey: 'courtyard',
        tier: 'extended',
        characterIds: ['char_ramesh', 'char_deepak'],
        fixedFacts: [
          { id: 'f_deepak', type: 'character', canonicalValue: 'Deepak', role: 'friend' },
          { id: 'f_tray', type: 'object', canonicalValue: 'sweet tray' },
        ],
        templateSentences: [
          {
            template: '{{f_deepak}} came by holding a {{f_tray}}.',
            factIds: ['f_deepak', 'f_tray'],
          },
        ],
      },
      {
        beatId: 'b7_outcome',
        sceneKey: 'courtyard',
        tier: 'core',
        characterIds: ['char_ramesh'],
        fixedFacts: [
          { id: 'f_outcome', type: 'outcome', canonicalValue: 'met friends on the porch' },
          { id: 'f_joy', type: 'feeling', canonicalValue: 'warm and glad' },
        ],
        templateSentences: [
          {
            template: 'At dusk, he {{f_outcome}} and felt {{f_joy}}.',
            factIds: ['f_outcome', 'f_joy'],
          },
        ],
      },
    ],
  },
];
