import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  vus: 3,
  duration: "10s",
  thresholds: { checks: ["rate==1"], http_req_failed: ["rate==0"] },
};
export default function () {
  const response = http.get("http://api:8000/api/v1/localities");
  check(response, {
    "catalog available": (r) => r.status === 200 && r.json().length > 0,
  });
  sleep(0.5);
}
