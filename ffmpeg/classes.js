ייבוא ​​{ FFMessageType } מ- "./const.js";
ייבוא ​​{ getMessageID } מקובץ "./utils.js";
ייבוא ​​{ ERROR_TERMINATED, ERROR_NOT_LOADED } מ- "./errors.js";
/**
 * מספק ממשקי API לאינטראקציה עם עובד האינטרנט של ffmpeg.
 *
 * @דוגמה
 * ```ts
 * const ffmpeg = FFmpeg חדש();
 * ```
 */
ייצוא מחלקה FFmpeg {
    #עובד = null;
    /**
     * #פותר ודוחה מסלולים מבטיח פותר ודוחה ל
     * להיקרא כאשר נקבל הודעה מעובד אינטרנט.
     */
    #פתור = {};
    #דחיות = {};
    #logEventCallbacks = [];
    #התקדמותאירועקריאות חוזרות = [];
    טעון = שקר;
    /**
     * רישום מטפלי אירועי הודעות עובד.
     */
    #registerHandlers = () => {
        אם (עובד זה) {
            this.#worker.onmessage = ({ data: { id, type, data }, }) => {
                מתג (סוג) {
                    סוג הודעה של מקרה FF.LOAD:
                        זה.טעון = נכון;
                        זה.#פותר[id](נתונים);
                        לִשְׁבּוֹר;
                    סוג הודעה של מקרה FF.MOUNT:
                    סוג הודעה של מקרה FF.UNMOUNT:
                    מקרה FFMessageType.EXEC:
                    מקרה FFMessageType.WRITE_FILE:
                    סוג הודעה של מקרה FF.READ_FILE:
                    סוג_הודעה של מקרה FF.DELETE_FILE:
                    סוג הודעה של מקרה FF.RENAME:
                    סוג הודעה של מקרה FF.CREATE_DIR:
                    סוג הודעה של מקרה FF.LIST_DIR:
                    סוג הודעה של מקרה FF.DELETE_DIR:
                        זה.#פותר[id](נתונים);
                        לִשְׁבּוֹר;
                    סוג הודעה של מקרה FF.LOG:
                        this.#logEventCallbacks.forEach((f) => f(נתונים));
                        לִשְׁבּוֹר;
                    סוג הודעה של מקרה FF.התקדמות:
                        this.#progressEventCallbacks.forEach((f) => f(נתונים));
                        לִשְׁבּוֹר;
                    סוג הודעה של מקרה FF.ERROR:
                        this.#rejects[id](נתונים);
                        לִשְׁבּוֹר;
                }
                מחק את זה.#פותר[id];
                מחק את זה.#דחייה[מזהה];
            };
        }
    };
    /**
     * פונקציה גנרית לשליחת הודעות לעובד אינטרנט.
     */
    #שלח = ({סוג, נתונים}, העברה = [], אות) => {
        אם (!זה.#עובד) {
            החזר את Promise.reject(ERROR_NOT_LOADED);
        }
        להחזיר הבטחה חדשה ((לפתור, לדחות) => {
            const id = getMessageID();
            this.#worker ו-this.#worker.postMessage({ id, type, data }, trans);
            זה.#פתור[id] = פתרון;
            this.#rejects[id] = דחייה;
            signal?.addEventListener("abort", () => {
                reject(new DOMEException(`הודעה מס' ${id} בוטלה`, "AbortError"));
            }, { פעם אחת: נכון });
        });
    };
    ב(אירוע, קריאה חוזרת) {
        אם (אירוע === "יומן") {
            ‏this.#logEventCallbacks.push(callback);
        }
        אחרת אם (אירוע === "התקדמות") {
            זה.#התקדמותEventCallbacks.push(callback);
        }
    }
    כבוי (אירוע, קריאה חוזרת) {
        אם (אירוע === "יומן") {
            this.#logEventCallbacks = this.#logEventCallbacks.filter((f) => f !== קריאה חוזרת);
        }
        אחרת אם (אירוע === "התקדמות") {
            this.#progressEventCallbacks = this.#progressEventCallbacks.filter((f) => f !== callback);
        }
    }
    /**
     * טוען את ffmpeg-core בתוך web worker. נדרש לקרוא לשיטה זו תחילה
     * כאשר הוא מאתחל את WebAssembly ומשתנים חיוניים אחרים.
     *
     * @קטגוריה FFmpeg
     * @returns `true` אם ליבת ffmpeg נטענת בפעם הראשונה.
     */
    טעינה = ({ classWorkerURL, ...קונפיגורציה } = {}, { אות } = {}) => {
        אם (!זה.#עובד) {
            זה.#worker = classWorkerURL ?
                עובד חדש (כתובת URL חדשה (classWorkerURL, import.meta.url), {
                    סוג: "מודול",
                }) :
                // אנחנו צריכים לשכפל את הקוד כאן כדי להפעיל את webpack
                // לאגד את worekr.js כאן.
                עובד חדש (כתובת URL חדשה ("./worker.js", import.meta.url), {
                    סוג: "מודול",
                });
            זה.#registerHandlers();
        }
        החזר את זה.#send({
            סוג: FFMessageType.LOAD,
            נתונים: תצורה,
        }, לא מוגדר, אות);
    };
    /**
     * בצע את פקודת ffmpeg.
     *
     * @הערות
     * כדי להימנע מבעיות קלט/פלט נפוצות, ["-nostdin", "-y"] מוצמדים ל-args
     * כברירת מחדל.
     *
     * @דוגמה
     * ```ts
     * const ffmpeg = FFmpeg חדש();
     * המתן ל- ffmpeg.load();
     * await ffmpeg.writeFile("video.avi", ...);
     * // ffmpeg -i וידאו.avi וידאו.mp4
     * await ffmpeg.exec(["-i", "video.avi", "video.mp4"]);
     * נתונים קבועים = ffmpeg.readFile("video.mp4");
     * ```
     *
     * @returns `0` אם אין שגיאה, `!= 0` אם timeout (1) או שגיאה.
     * @קטגוריה FFmpeg
     */
    ביצוע = (
    /** ארגומנטים של שורת הפקודה ffmpeg */
    ארגומנטים,
    /**
     * אלפיות השנייה להמתנה לפני עצירת ביצוע הפקודה.
     *
     * @ערך ברירת מחדל -1
     */
    פסק זמן = -1, { אות } = {}) => זה.#שלח({
        סוג: FFMessageType.EXEC,
        נתונים: { args, פסק זמן },
    }, לא מוגדר, אות);
    /**
     * סיום כל קריאות ה-API הפעילות וסיום תהליך ה-web worker.
     יש לקרוא שוב ל-`FFmpeg.load()` לפני קריאה ל-APIs אחרים.
     *
     * @קטגוריה FFmpeg
     */
    סיום = () => {
        const ids = Object.keys(this.#rejects);
        // דוחה את כל ההבטחות שלא הושלמו.
        עבור (מזהה קבוע של מזהים) {
            ‏this.#rejects[id](ERROR_TERMINATED);
            מחק את זה.#דחייה[מזהה];
            מחק את זה.#פותר[id];
        }
        אם (עובד זה) {
            this.#worker.terminate();
            זה.#עובד = null;
            זה.טעון = שקר;
        }
    };
    /**
     * כתוב נתונים לקובץ ffmpeg.wasm.
     *
     * @דוגמה
     * ```ts
     * const ffmpeg = FFmpeg חדש();
     * המתן ל- ffmpeg.load();
     * await ffmpeg.writeFile("video.avi", await fetchFile("../video.avi"));
     * await ffmpeg.writeFile("text.txt", "שלום עולם");
     * ```
     *
     מערכת קבצים של @category
     */
    writeFile = (נתיב, נתונים, { אות } = {}) => {
        קבוע טרנס = [];
        אם (מופע נתונים של Uint8Array) {
            trans.push(data.buffer);
        }
        החזר את זה.#send({
            סוג: FFMessageType.WRITE_FILE,
            נתונים: { נתיב, נתונים },
        }, טרנס, אות);
    };
    הר = (סוג_fs, אפשרויות, נקודת_הרכבה) => {
        קבוע טרנס = [];
        החזר את זה.#send({
            סוג: FFMessageType.MOUNT,
            נתונים: { סוג_fs, אפשרויות, נקודת_mount },
        }, טרנס);
    };
    ניתוק = (mountPoint) => {
        קבוע טרנס = [];
        החזר את זה.#send({
            סוג: FFMessageType.UNMOUNT,
            נתונים: { נקודת הרכבה },
        }, טרנס);
    };
    /**
     * קרא נתונים מ-ffmpeg.wasm.
     *
     * @דוגמה
     * ```ts
     * const ffmpeg = FFmpeg חדש();
     * המתן ל- ffmpeg.load();
     * נתונים קבועים = await ffmpeg.readFile("video.mp4");
     * ```
     *
     מערכת קבצים של @category
     */
    קרא קובץ = (נתיב,
    /**
     * קידוד תוכן קובץ, תומך בשני קידודים:
     * - utf8: קריאת קובץ כקובץ טקסט, החזרת נתונים בסוג מחרוזת.
     * - בינארי: קרא את הקובץ כקובץ בינארי, החזר נתונים בסוג Uint8Array.
     *
     * קובץ בינארי @defaultValue
     */
    קידוד = "בינארי", { אות } = {}) => זה.#שלח({
        סוג: FFMessageType.READ_FILE,
        נתונים: { נתיב, קידוד },
    }, לא מוגדר, אות);
    /**
     * מחיקת קובץ.
     *
     מערכת קבצים של @category
     */
    מחיקת קובץ = (נתיב, { אות } = {}) => זה.#שלח({
        סוג: FFMessageType.DELETE_FILE,
        נתונים: { נתיב },
    }, לא מוגדר, אות);
    /**
     * שינוי שם של קובץ או ספרייה.
     *
     מערכת קבצים של @category
     */
    שנה שם = (oldPath, newPath, { signal } = {}) => this.#send({ }
        סוג: FFMessageType.RENAME,
        נתונים: { נתיב ישן, נתיב חדש },
    }, לא מוגדר, אות);
    /**
     * צור ספרייה.
     *
     מערכת קבצים של @category
     */
    createDir = (path, { signal } = {}) => this.#send({ }}
        סוג: FFMessageType.CREATE_DIR,
        נתונים: { נתיב },
    }, לא מוגדר, אות);
    /**
     * רשימת תוכן הספרייה.
     *
     מערכת קבצים של @category
     */
    listDir = (נתיב, { אות } = {}) => זה.#שלח({
        סוג: FFMessageType.LIST_DIR,
        נתונים: { נתיב },
    }, לא מוגדר, אות);
    /**
     * מחיקת ספרייה ריקה.
     *
     מערכת קבצים של @category
     */
    deleteDir = (path, { signal } = {}) => this.#send({ }
        סוג: FFMessageType.DELETE_DIR,
        נתונים: { נתיב },
    }, לא מוגדר, אות);
}
