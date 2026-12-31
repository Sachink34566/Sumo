import { HttpContextToken } from '@angular/common/http';

/** Set to true on a request to stop the automatic error message. */
export const SILENT = new HttpContextToken(() => false);
