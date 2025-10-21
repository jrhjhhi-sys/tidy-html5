#ifndef language_ku_h
#define language_ku_h
/*
 * language_ku.h
 * Localization support for HTML Tidy (Kurdish).
 *
 * This file follows the same structure as other language headers.
 *
 * [ ] THIS FILE WAS HAND MODIFIED.
 *
 * (c) 2015-2025 HTACG contributors
 */

#ifdef _MSC_VER
#pragma execution_character_set("utf-8")
#endif

/* Kurdish plural forms: generally two forms (like English). */
static uint whichPluralForm_ku(uint n) {
    /* Plural-Forms: nplurals=2; */
    return n != 1;
}

static languageDefinition language_ku = { whichPluralForm_ku, {
    /* Language code must be first. */
    { TIDY_LANGUAGE, 0, "ku" },

    /* Minimal set: provide general info plea to encourage localization. */
    { TEXT_GENERAL_INFO_PLEA, 0,
        "\n"
        "دەیتەوێت Tidy بە کوردی ببینیت؟ تکایە بیری لە یارمەتی دانەوەی\n"
        "زمانی کوردی بۆ HTML Tidy بکە. بۆ وردەکاری زیاتر سەردانی بکە\n"
        "https://github.com/htacg/tidy-html5/blob/master/README/LOCALIZE.md\n"
    },

    /* This MUST be present and last. */
    { TIDY_MESSAGE_TYPE_LAST, 0, NULL }
}};

#endif /* language_ku_h */
