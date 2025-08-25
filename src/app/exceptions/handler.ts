import {throwError} from 'rxjs'
import {HttpErrorResponse} from '@angular/common/http'

export class Handle {
    static render(error: HttpErrorResponse){
      return  throwError(error)
    }
}
