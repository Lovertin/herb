import {post} from '@/api/request'

export const uploadData = (data) => {
    return post('/uploadData', data);
}