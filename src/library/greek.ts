import { alphabetLibrary } from './alphabetic';

export const greekLibrary = alphabetLibrary('el', 'el', {
  alphabetTitle: 'Alphabet (24 letters)',
  alphabet: 'α β γ δ ε ζ η θ ι κ λ μ ν ξ ο π ρ σ τ υ φ χ ψ ω',
  sets: [
    { category: 'Character families', title: 'Vowels', mode: 'character', lines: 'α ε η ι ο υ ω' },
    { category: 'Character families', title: 'Final sigma', lines: 'σ | | sigma inside a word: σπίτι\nς | | final sigma at the end of a word: φίλος' },
    { category: 'Vowels and diacritics', title: 'Tonos and dialytika', lines: 'ά έ ή ί ό ύ ώ | | tonos: marks the stressed vowel\nϊ ϋ | | dialytika: the vowel is said on its own (προϋπόθεση)\nΐ ΰ | | tonos with dialytika' },
    { category: 'Combinations', title: 'Vowel pairs', lines: 'ου | | ou: που (where)\nαι | | e: και (and)\nει οι υι | | i: είναι (is), οικογένεια (family)\nαυ ευ | | av/af, ev/ef: αύριο (tomorrow), ευχαριστώ (thank you)' },
    { category: 'Combinations', title: 'Consonant pairs', lines: 'μπ | | b: μπύρα (beer)\nντ | | d: ντομάτα (tomato)\nγκ γγ | | g, ng: γκρι (grey), Αγγλία (England)\nτσ τζ | | ts, dz: τσάι (tea), τζάμι (window pane)' },
    { category: 'Similar characters', title: 'Same sound, different letters', lines: 'ο ω | | both o\nη ι υ | | all i\nε αι | | both e\nν υ | | n · i (look alike)\nρ π | | r · p' },
  ],
  words: [['σπίτι', 'house'], ['νερό', 'water'], ['ψωμί', 'bread'], ['βιβλίο', 'book'], ['γάτα', 'cat'], ['σκύλος', 'dog'], ['σχολείο', 'school'], ['φίλος', 'friend'], ['μητέρα', 'mother'], ['πατέρας', 'father']],
  numbers: [['ένα', 'one'], ['δύο', 'two'], ['τρία', 'three'], ['τέσσερα', 'four'], ['πέντε', 'five'], ['έξι', 'six'], ['επτά', 'seven'], ['οκτώ', 'eight'], ['εννέα', 'nine'], ['δέκα', 'ten']],
  days: [['Δευτέρα', 'Monday'], ['Τρίτη', 'Tuesday'], ['Τετάρτη', 'Wednesday'], ['Πέμπτη', 'Thursday'], ['Παρασκευή', 'Friday'], ['Σάββατο', 'Saturday'], ['Κυριακή', 'Sunday']],
  expressions: [['γεια σου', 'hi, bye (informal)'], ['γεια σας', 'hello (formal)'], ['ευχαριστώ', 'thank you'], ['παρακαλώ', 'please, you are welcome'], ['συγγνώμη', 'sorry'], ['αντίο', 'goodbye'], ['ναι', 'yes'], ['όχι', 'no'], ['τι κάνεις;', 'how are you? (; is the Greek question mark)']],
  sentences: 'Είμαι φοιτητής.\nΑυτό είναι ένα βιβλίο.\nΜου αρέσει ο καφές.',
});
