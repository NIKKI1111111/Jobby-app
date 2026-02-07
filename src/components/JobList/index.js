import './index.css'
import {ImStarFull, ImLocation, ImBriefcase} from 'react-icons/im'
import {Link} from 'react-router-dom'

const JobList = props => {
  const {jobInfo} = props
  const {
    id,
    companyLogo,
    employmentType,
    jobDescription,
    location,
    lpa,
    rating,
    title,
  } = jobInfo

  return (
    <li className="job-card">
      <Link to={`/jobs/${id}`} className="job-link">
        <div className="logo-title">
          <img src={companyLogo} className="company-logo" alt="company logo" />
          <div className="name-star">
            <h1 className="c-name">{title}</h1>
            <div className="star">
              <ImStarFull className="icon" />
              <p className="rate">{rating}</p>
            </div>
          </div>
        </div>

        <div className="location-lpa">
          <div className="icons-mini">
            <ImLocation className="icon" />
            <p className="loc">{location}</p>
            <ImBriefcase className="icon" />
            <p>{employmentType}</p>
          </div>
          <p>{lpa}</p>
        </div>

        <hr className="hrr" />

        <div className="job-des">
          <h1 className="des">Description</h1>
          <p className="des-para">{jobDescription}</p>
        </div>
      </Link>
    </li>
  )
}

export default JobList
